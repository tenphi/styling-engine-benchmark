import { ComboBox } from './ComboBox';
import type { ComboBoxProps } from './ComboBox';
import './customized.css';

/** Task 2, in plain CSS: the ComboBox customized through `classNames`. */
export function CustomizedDemo(props: ComboBoxProps) {
  return (
    <div className="customized">
      <ComboBox
        {...props}
        classNames={{
          root: 'customized-root',
          field: 'customized-field',
          button: 'customized-button',
          popover: 'customized-popover',
          option: 'customized-option',
        }}
      />
    </div>
  );
}
