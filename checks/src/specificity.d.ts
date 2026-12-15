// `@bramus/specificity` ships types, but its `exports` doesn't point to them,
// so NodeNext resolution can't find them. The part css-metrics.ts uses:
declare module '@bramus/specificity' {
  interface SpecificityValue {
    a: number;
    b: number;
    c: number;
  }

  export default class Specificity {
    readonly value: SpecificityValue;
    static calculate(selector: string): Specificity[];
    static max(...specificities: Specificity[]): Specificity;
  }
}
