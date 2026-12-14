import {
  Button,
  ComboBox as AriaComboBox,
  FieldError,
  Group,
  Input,
  Label,
  ListBox,
  ListBoxItem,
  Popover,
  Text,
} from 'react-aria-components';
import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';

import { CheckIcon, ChevronIcon } from '../../fixtures/base/src/icons';
import './combobox.css';

export interface ComboBoxItem {
  id: string;
  name: string;
}

export type ComboBoxPart =
  | 'root'
  | 'label'
  | 'field'
  | 'input'
  | 'button'
  | 'icon'
  | 'description'
  | 'error'
  | 'popover'
  | 'listbox'
  | 'option'
  | 'check'
  | 'optionLabel';

export interface ComboBoxProps extends Omit<
  AriaComboBoxProps<ComboBoxItem>,
  'children' | 'items' | 'className'
> {
  items: ComboBoxItem[];
  label: string;
  placeholder?: string;
  description?: string;
  errorMessage?: string;
  size?: 'small' | 'medium';
  /**
   * Class names to add to each part. Style them in a stylesheet loaded after
   * the ComboBox's own, and use the parts' `data-*` state attributes for
   * state-specific styles.
   */
  classNames?: Partial<Record<ComboBoxPart, string>>;
}

/** A ComboBox built on React Aria Components, styled with plain CSS. */
export function ComboBox({
  items,
  label,
  placeholder,
  description,
  errorMessage,
  size = 'medium',
  classNames = {},
  ...props
}: ComboBoxProps) {
  return (
    <AriaComboBox
      {...props}
      items={items}
      data-part="root"
      data-size={size}
      className={classNames.root}
    >
      <Label data-part="label" className={classNames.label}>
        {label}
      </Label>
      <Group data-part="field" className={classNames.field}>
        <Input
          data-part="input"
          placeholder={placeholder}
          className={classNames.input}
        />
        <Button data-part="button" className={classNames.button}>
          <ChevronIcon data-part="icon" className={classNames.icon} />
        </Button>
      </Group>
      {description && (
        <Text
          slot="description"
          data-part="description"
          className={classNames.description}
        >
          {description}
        </Text>
      )}
      {errorMessage && (
        <FieldError data-part="error" className={classNames.error}>
          {errorMessage}
        </FieldError>
      )}
      <Popover
        data-part="popover"
        data-size={size}
        offset={4}
        maxHeight={280}
        className={classNames.popover}
      >
        <ListBox data-part="listbox" className={classNames.listbox}>
          {(item: ComboBoxItem) => (
            <ListBoxItem
              id={item.id}
              textValue={item.name}
              data-part="option"
              className={classNames.option}
            >
              <CheckIcon data-part="check" className={classNames.check} />
              <span data-part="option-label" className={classNames.optionLabel}>
                {item.name}
              </span>
            </ListBoxItem>
          )}
        </ListBox>
      </Popover>
    </AriaComboBox>
  );
}
