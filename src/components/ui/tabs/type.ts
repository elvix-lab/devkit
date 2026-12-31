import React from 'react';

export interface TabsItem<T extends string = string> {
  id: T;
  label: string;
  icon?: React.ReactNode;
  badge?: string | number;
  disabled?: boolean;
}

export interface TabsProps<T extends string = string> {
  items: Array<TabsItem<T>>;
  value: T;
  onChange: (value: T) => void;
  variant?: 'pill' | 'underline';
  size?: 'xs' | 'sm' | 'md';
  className?: string;
}
