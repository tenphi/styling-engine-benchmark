# Tasty: what a customization costs under other component splits

Task 2 added about 13 KB of CSS in the Tasty runs, against 0.8 to 1.8 KB for the other engines. Both Tasty agents kept the field, the input, the button and the icon as sub-elements of the ComboBox root. All sub-elements share one style chunk ([tenphi/tasty#502](https://github.com/tenphi/tasty/issues/502)), so changing one emits every sub-element's rules again.

`measure.mjs` takes the runtime Tasty pilot's styles and its Task 2 customization from `styles.mjs`, copied from `tasty/run-1`. It renders them with the project's own Tasty and setup through `computeStyles()`, the core `tasty()` uses. It counts the CSS the customization adds, under four ways to split the component:

| Split | Task 1 CSS | Task 2 adds | gzip |
| --- | --- | --- | --- |
| A. As written: field, input, button and icon are sub-elements of the root | 14,561 B | +13,756 B | +754 B |
| B. The field is a component; input, button and icon are its sub-elements | 14,365 B | +12,936 B | +740 B |
| C. The field and the button are components | 14,311 B | +9,381 B | +623 B |
| D. Every part is a component | 13,981 B | +6,504 B | +563 B |

Split A reproduces what the browser measured (+13,205 B). The popover and the option are their own components in every split, as the agent wrote them.

Run it on an assembled Tasty fixture:

```bash
node scripts/assemble.ts tasty build/tasty
node runs/pilot/analysis/tasty-splits/measure.mjs build/tasty
```

Tasty 3.20.0 (the pilot's project) and 3.20.1 (the fixture) give the same numbers.
