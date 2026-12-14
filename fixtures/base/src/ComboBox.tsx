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

import { CheckIcon, ChevronIcon } from './icons';

export interface ComboBoxItem {
  id: string;
  name: string;
}

export interface ComboBoxProps extends Omit<
  AriaComboBoxProps<ComboBoxItem>,
  'children' | 'items'
> {
  items: ComboBoxItem[];
  label: string;
  placeholder?: string;
  description?: string;
  errorMessage?: string;
  size?: 'small' | 'medium';
}

/**
 * A ComboBox built on React Aria Components, with no styles yet.
 *
 * Every part carries a `data-part` attribute, and the root and the popover a
 * `data-size` attribute. Keep the `data-part` attributes on the same elements.
 */
export function ComboBox({
  items,
  label,
  placeholder,
  description,
  errorMessage,
  size = 'medium',
  ...props
}: ComboBoxProps) {
  return (
    <AriaComboBox {...props} items={items} data-part="root" data-size={size}>
      <Label data-part="label">{label}</Label>
      <Group data-part="field">
        <Input data-part="input" placeholder={placeholder} />
        <Button data-part="button">
          <ChevronIcon data-part="icon" />
        </Button>
      </Group>
      {description && (
        <Text slot="description" data-part="description">
          {description}
        </Text>
      )}
      {errorMessage && (
        <FieldError data-part="error">{errorMessage}</FieldError>
      )}
      <Popover data-part="popover" data-size={size} offset={4} maxHeight={280}>
        <ListBox data-part="listbox">
          {(item: ComboBoxItem) => (
            <ListBoxItem id={item.id} textValue={item.name} data-part="option">
              <CheckIcon data-part="check" />
              <span data-part="option-label">{item.name}</span>
            </ListBoxItem>
          )}
        </ListBox>
      </Popover>
    </AriaComboBox>
  );
}
