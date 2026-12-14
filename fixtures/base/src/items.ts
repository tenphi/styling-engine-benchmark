import type { ComboBoxItem } from './ComboBox';

export const FRAMEWORKS: ComboBoxItem[] = [
  { id: 'react', name: 'React' },
  { id: 'vue', name: 'Vue' },
  { id: 'svelte', name: 'Svelte' },
  { id: 'solid', name: 'Solid' },
  { id: 'angular', name: 'Angular' },
  { id: 'qwik', name: 'Qwik' },
  { id: 'preact', name: 'Preact' },
  { id: 'lit', name: 'Lit' },
];

export const MANY_ITEMS: ComboBoxItem[] = Array.from(
  { length: 40 },
  (_, index) => ({ id: `item-${index + 1}`, name: `Item ${index + 1}` }),
);
