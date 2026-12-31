export interface ComboOption<T extends string | number = string> {
  value: T;
  label: string;
  hint?: string;
}

export interface ComboboxProps<T extends string | number = string> {
  value: T;
  onChange: (value: T) => void;
  options: Array<ComboOption<T>>;
  label?: string;
  placeholder?: string;
  suffix?: string;
  inputMode?: 'text' | 'numeric' | 'decimal';
  size?: 'xs' | 'sm' | 'md';
  disabled?: boolean;
  /** Parse a free-form typed string into a valid value. Return null to reject/keep previous. */
  parseCustomValue?: (raw: string) => T | null;
  /** Format the active value shown inside the single input box. */
  displayValue?: (val: T) => string;
  helperText?: string;
  toggleAriaLabel?: string;
  customHint?: string;
  emptyText?: string;
  wrapperClassName?: string;
  inputClassName?: string;
  optionsClassName?: string;
}
