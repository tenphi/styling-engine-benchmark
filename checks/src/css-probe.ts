/**
 * Records the CSS a page uses while the checks walk it, for the CSS metrics
 * (`css-metrics.ts` reads the dump):
 *
 * - the text of every author stylesheet, read at the end, so styles a
 *   runtime engine injected during the walk are in it;
 * - rule coverage over the whole walk: which rules ever matched an element;
 * - for each element a check reads, the author rules that matched it, with
 *   the properties each one sets. Two rules setting one property on one
 *   element is a cascade conflict.
 *
 * It only reads: it never changes the page.
 */
import type { CDPSession } from 'playwright';

import type { Target } from './page.ts';

/** Where a rule starts in its sheet: the first selector's position. */
export interface RuleRef {
  sheet: string;
  /** 0-based, as DevTools reports it. */
  line: number;
  column: number;
}

export interface MatchedRule extends RuleRef {
  selector: string;
  /** The longhands and custom properties the rule sets. */
  properties: string[];
}

export interface Sample {
  target: string;
  rules: MatchedRule[];
}

export interface SheetDump {
  id: string;
  sourceURL: string;
  isInline: boolean;
  isConstructed: boolean;
  text: string;
}

export interface CssDump {
  sheets: SheetDump[];
  /** Style rules by start offset in their sheet, and whether one matched. */
  usage: { sheet: string; start: number; end: number; used: boolean }[];
  samples: Sample[];
}

interface Header {
  styleSheetId: string;
  origin: string;
  sourceURL: string;
  isInline: boolean;
  isConstructed?: boolean;
}

interface CdpProperty {
  name: string;
  parsedOk?: boolean;
  disabled?: boolean;
  longhandProperties?: { name: string }[];
}

interface CdpRule {
  styleSheetId?: string;
  origin: string;
  selectorList: {
    text: string;
    selectors: {
      text: string;
      range?: { startLine: number; startColumn: number };
    }[];
  };
  style: {
    cssProperties: CdpProperty[];
    shorthandEntries: { name: string }[];
  };
}

/** Finds a target the way `snap()` does, as an expression for DevTools. */
function finder(target: Target): string {
  return `(() => {
    const target = ${JSON.stringify(target)};
    const all = [...document.querySelectorAll(target.sel)];
    if (target.text?.startsWith('>'))
      return all[target.index ?? 0]?.querySelector('[data-part="' + target.text.slice(1) + '"]') ?? null;
    if (target.text !== undefined)
      return all.find((el) => el.textContent?.trim() === target.text) ?? null;
    return all[target.index ?? 0] ?? null;
  })()`;
}

export class CssProbe {
  private readonly headers = new Map<string, Header>();
  private readonly samples: Sample[] = [];
  private readonly seen = new Set<string>();
  private readonly cdp: CDPSession;

  private constructor(cdp: CDPSession) {
    this.cdp = cdp;
  }

  /** Starts recording. Call it once the page has loaded. */
  static async start(cdp: CDPSession): Promise<CssProbe> {
    const probe = new CssProbe(cdp);
    cdp.on('CSS.styleSheetAdded', ({ header }: { header: Header }) => {
      probe.headers.set(header.styleSheetId, header);
    });
    await cdp.send('DOM.enable');
    // DOM.requestNode only works once the document has been requested.
    await cdp.send('DOM.getDocument', { depth: 0 });
    await cdp.send('CSS.enable');
    await cdp.send('CSS.startRuleUsageTracking');
    return probe;
  }

  /** Records the author rules that match a target right now. */
  async sample(target: Target): Promise<void> {
    const { result } = (await this.cdp.send('Runtime.evaluate', {
      expression: finder(target),
    })) as { result: { objectId?: string } };
    if (!result.objectId) return;
    try {
      const { nodeId } = (await this.cdp.send('DOM.requestNode', {
        objectId: result.objectId,
      })) as { nodeId: number };
      const { matchedCSSRules = [] } = (await this.cdp.send(
        'CSS.getMatchedStylesForNode',
        { nodeId },
      )) as { matchedCSSRules?: { rule: CdpRule }[] };
      const rules: MatchedRule[] = [];
      for (const { rule } of matchedCSSRules) {
        if (rule.origin !== 'regular' || !rule.styleSheetId) continue;
        const range = rule.selectorList.selectors[0]?.range;
        if (!range) continue;
        rules.push({
          sheet: rule.styleSheetId,
          line: range.startLine,
          column: range.startColumn,
          selector: rule.selectorList.text,
          properties: propertiesOf(rule),
        });
      }
      const key = `${JSON.stringify(target)}|${rules
        .map((rule) => `${rule.sheet}:${rule.line}:${rule.column}`)
        .join(',')}`;
      if (this.seen.has(key)) return;
      this.seen.add(key);
      this.samples.push({ target: JSON.stringify(target), rules });
    } catch {
      // The element went away between the read and the probe.
    } finally {
      await this.cdp
        .send('Runtime.releaseObject', { objectId: result.objectId })
        .catch(() => undefined);
    }
  }

  /** Stops recording and returns everything. */
  async stop(): Promise<CssDump> {
    const { ruleUsage } = (await this.cdp.send(
      'CSS.stopRuleUsageTracking',
    )) as {
      ruleUsage: {
        styleSheetId: string;
        startOffset: number;
        endOffset: number;
        used: boolean;
      }[];
    };
    const sheets: SheetDump[] = [];
    for (const header of this.headers.values()) {
      if (header.origin !== 'regular') continue;
      try {
        const { text } = (await this.cdp.send('CSS.getStyleSheetText', {
          styleSheetId: header.styleSheetId,
        })) as { text: string };
        sheets.push({
          id: header.styleSheetId,
          sourceURL: header.sourceURL,
          isInline: header.isInline,
          isConstructed: header.isConstructed ?? false,
          text,
        });
      } catch {
        // Removed during the walk: its rules no longer apply.
      }
    }
    const ids = new Set(sheets.map((sheet) => sheet.id));
    return {
      sheets,
      usage: ruleUsage
        .filter((usage) => ids.has(usage.styleSheetId))
        .map((usage) => ({
          sheet: usage.styleSheetId,
          start: usage.startOffset,
          end: usage.endOffset,
          used: usage.used,
        })),
      samples: this.samples,
    };
  }
}

/** The longhands a rule sets: a shorthand counts as its longhands. */
function propertiesOf(rule: CdpRule): string[] {
  const shorthands = new Set(rule.style.shorthandEntries.map((s) => s.name));
  const names = new Set<string>();
  for (const property of rule.style.cssProperties) {
    if (property.disabled || property.parsedOk === false) continue;
    if (property.longhandProperties?.length) {
      for (const longhand of property.longhandProperties)
        names.add(longhand.name);
    } else if (!shorthands.has(property.name)) {
      names.add(property.name);
    }
  }
  return [...names].sort();
}
