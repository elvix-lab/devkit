import React, { forwardRef } from 'react';
import { ButtonProps, ButtonVariant, ButtonSize } from './type';
import { cn } from '../../../utils/cn';
import { Loader2 } from 'lucide-react';

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'text-white shadow-xs hover:brightness-105 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[var(--primary)]',
  secondary:
    'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-[0.97]',
  outline:
    'border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 active:scale-[0.97]',
  ghost:
    'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/80 active:scale-[0.97]',
  danger:
    'bg-rose-600 text-white hover:bg-rose-700 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-rose-500 shadow-xs',
};

const sizeClasses: Record<ButtonSize, string> = {
  xs: 'px-2.5 py-1 text-[11px] gap-1 rounded-md',
  sm: 'px-3 py-1.5 text-xs gap-1.5 rounded-lg',
  md: 'px-4 py-2 text-sm gap-2 rounded-xl',
  lg: 'px-5 py-2.5 text-base gap-2.5 rounded-xl',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'secondary',
      size = 'sm',
      isLoading = false,
      leftIcon,
      rightIcon,
      fullWidth = false,
      disabled,
      className,
      children,
      style,
      type = 'button',
      ...props
    },
    ref
  ) => {
    const isPrimary = variant === 'primary';

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || isLoading}
        style={{
          ...(isPrimary ? { backgroundColor: 'var(--primary)' } : {}),
          ...style,
        }}
        className={cn(
          'inline-flex items-center justify-center font-medium transition-[transform,background-color,border-color,color,box-shadow,filter] duration-150 ease-[var(--ease-out)] select-none cursor-pointer',
          'disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none',
          variantClasses[variant],
          sizeClasses[size],
          fullWidth && 'w-full',
          className
        )}
        {...props}
      >
        {isLoading ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
        ) : (
          leftIcon && <span className="inline-flex items-center justify-center shrink-0">{leftIcon}</span>
        )}
        {children && (
          <span className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0">
            {children}
          </span>
        )}
        {!isLoading && rightIcon && (
          <span className="inline-flex items-center justify-center shrink-0">{rightIcon}</span>
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';
export * from './type';
