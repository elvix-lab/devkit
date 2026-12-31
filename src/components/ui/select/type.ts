import React from 'react';

export interface SelectOption<T extends string | number = string> {
  value: T;
  label: string;
  description?: string;
  disabled?: boolean;
}

export interface SelectProps<T extends string | number = string> {
  value: T;
  onChange: (value: T) => void;
  options: Array<SelectOption<T>>;
  label?: string;
  placeholder?: string;
  size?: 'xs' | 'sm' | 'md';
  disabled?: boolean;
  className?: string;
  wrapperClassName?: string;
  buttonClassName?: string;
  optionsClassName?: string;
}
