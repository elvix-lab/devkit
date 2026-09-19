import React from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual style variant */
  variant?: ButtonVariant;
  /** Size scale */
  size?: ButtonSize;
  /** Show loading spinner state */
  isLoading?: boolean;
  /** Optional icon on the left */
  leftIcon?: React.ReactNode;
  /** Optional icon on the right */
  rightIcon?: React.ReactNode;
  /** Stretch full width of container */
  fullWidth?: boolean;
  /** Additional CSS class names */
  className?: string;
  /** Children elements */
  children?: React.ReactNode;
}
