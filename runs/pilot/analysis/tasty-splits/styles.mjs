// The runtime Tasty pilot's styles (runs/pilot/tasty/run-1, ComboBox.tsx),
// and its Task 2 customization (CustomizedDemo.tsx).
const motion = (value) => ({ '': value, '@media(prefers-reduced-motion: reduce)': 'none' });

export const parts = {
  Label: { preset: 'caption / strong', color: { '': '#text', disabled: '#text-disabled' } },
  Field: {
    display: 'flex', flow: 'row', alignItems: 'center', gap: '.5x', boxSizing: 'border-box',
    height: { '': '5x', 'size=small': '4x' },
    padding: { '': '1.5x left, .5x right', 'size=small': '1.25x left, .5x right' },
    radius: { '': '1x', 'size=small': '1r' },
    fill: { '': '#field', disabled: '#field-disabled' },
    border: { '': '1bw solid #border', '@own(hovered)': '1bw solid #border-strong', focused: '1bw solid #accent', invalid: '1bw solid #danger', disabled: '1bw solid #border' },
    outline: { '': '2bw none #clear / 0', focused: '2bw solid #focus / 0', 'invalid & focused': '2bw solid #danger-focus / 0', disabled: '2bw none #clear / 0' },
    transition: motion('border ease-out, outline ease-out'),
  },
  Input: {
    flexGrow: 1, flexShrink: 1, width: 'min 0', margin: 0, padding: 0, border: 'none', outline: 'none',
    fill: '#clear', preset: 'body', color: { '': '#text', disabled: '#text-disabled' },
    Placeholder: { $: '&::placeholder', color: { '': '#text-soft', disabled: '#text-disabled' }, opacity: 1 },
  },
  Button: {
    display: 'grid', placeItems: 'center', flexShrink: 0, boxSizing: 'border-box',
    width: { '': '4x', 'size=small': '3x' }, height: { '': '4x', 'size=small': '3x' },
    margin: 0, padding: 0, border: 'none', outline: 'none',
    radius: { '': '1r', 'size=small': '.5x' },
    fill: { '': '#clear', '@own(hovered)': '#hover', '@own(pressed)': '#pressed', disabled: '#clear' },
    cursor: 'default', transition: motion('fill ease-out'),
  },
  Icon: { display: 'block', color: { '': '#text-soft', disabled: '#text-disabled' }, rotate: { '': '0deg', open: '180deg' }, transition: motion('rotate ease-out') },
  Description: { preset: 'caption', color: '#text-soft' },
  Error: { preset: 'caption', color: '#danger-text' },
};

export const rootOwn = { $transition: '150ms', display: 'flex', flow: 'column', gap: '.75x', width: '30x' };

export const popover = {
  '$enter-duration': '150ms', '$exit-duration': '100ms', '$slide-offset': { '': '-.5x', 'placement=top': '.5x' },
  display: 'flex', flow: 'column', boxSizing: 'border-box', width: '$trigger-width', padding: '.5x',
  border: '1bw solid #border', radius: { '': '1cr', 'size=small': '1x' }, fill: '#popover',
  shadow: '0 1x 3x 0 #shadow', outline: 'none', overflow: 'hidden',
  animation: { '': 'none', entering: 'combobox-popover-in $enter-duration ease-out', exiting: 'combobox-popover-out $exit-duration ease-in forwards', '@media(prefers-reduced-motion: reduce)': 'none' },
  '@keyframes': {
    'combobox-popover-in': { from: { opacity: 0, translate: '0 $slide-offset' }, to: { opacity: 1, translate: '0 0' } },
    'combobox-popover-out': { from: { opacity: 1, translate: '0 0' }, to: { opacity: 0, translate: '0 $slide-offset' } },
  },
  Listbox: { display: 'flex', flow: 'column', height: 'min 0', overflow: 'auto', outline: 'none' },
};

export const option = {
  display: 'flex', flow: 'row', alignItems: 'center', gap: '1x', flexShrink: 0, boxSizing: 'border-box',
  height: { '': '4x', 'size=small': '3.5x' }, padding: '1x left right', radius: { '': '1r', 'size=small': '.5x' },
  fill: { '': '#clear', 'focused | hovered': '#hover', disabled: '#clear' }, outline: 'none', cursor: 'default',
  Check: { display: 'block', flexShrink: 0, color: '#accent', visibility: { '': 'hidden', selected: 'visible', disabled: 'hidden' } },
  OptionLabel: {
    flexGrow: 1, width: 'min 0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
    preset: { '': 'body', selected: 'body / strong' }, color: { '': '#text', disabled: '#text-disabled' },
  },
};

const wide = '@(w >= 640px)';
export const custom = {
  rootOwn: {
    '#accent': '#brand', '#accent-soft': '#brand-soft', '#focus': '#brand-focus',
    display: 'grid', flow: 'row', gridColumns: { '': '1sf', [wide]: 'max-content 40x' },
    gap: { '': '.75x', [wide]: '.75x 1.5x' },
    width: { '': '100%', '@(w >= 480px)': '40x', [wide]: 'max-content' },
  },
  Label: { gridColumn: '1', alignSelf: { '': 'auto', [wide]: 'center' } },
  Field: {
    gridColumn: { '': '1', [wide]: '2' }, radius: 'round',
    border: { '': '2bw solid #border', '@own(hovered)': '2bw solid #accent', focused: '2bw solid #accent', invalid: '2bw solid #danger', disabled: '2bw solid #border' },
  },
  Button: { radius: 'round' },
  Description: { gridColumn: { '': '1', [wide]: '2' } },
  Error: { gridColumn: { '': '1', [wide]: '2' } },
  popover: { '#accent': '#brand', '#accent-soft': '#brand-soft', '#focus': '#brand-focus', radius: '1.75x' },
  option: { fill: { '': '#clear', selected: '#accent-soft', 'focused | hovered': '#hover', disabled: '#clear' }, OptionLabel: { preset: 'body' } },
};
