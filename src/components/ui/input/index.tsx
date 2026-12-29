import React, { forwardRef } from 'react';
import { InputProps } from './type';
import { cn } from '../../../utils/cn';

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      leftIcon,
      rightIcon,
      error = false,
      helperText,
      label,
      wrapperClassName,
      className,
      id,
      disabled,
      ...props
    },
    ref
  ) => {
    return (
      <div className={cn('w-full flex flex-col gap-1', wrapperClassName)}>
        {label && (
          <label
            htmlFor={id}
            className="text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            {label}
          </label>
        )}
        <div className="relative flex items-center w-full">
          {leftIcon && (
            <div className="absolute left-3 flex items-center pointer-events-none text-slate-400">
              {leftIcon}
            </div>
          )}
          <input
            id={id}
            ref={ref}
            disabled={disabled}
            className={cn(
              'w-full py-1.5 text-xs rounded-lg transition-[border-color,background-color,box-shadow] duration-150 ease-[var(--ease-out)]',
              'bg-white dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 placeholder-slate-400',
              'border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-1 focus:ring-[var(--primary)] focus:border-[var(--primary)]',
              'disabled:bg-slate-100 dark:disabled:bg-slate-900 disabled:opacity-60 disabled:cursor-not-allowed',
              leftIcon ? 'pl-9' : 'pl-3',
              rightIcon ? 'pr-9' : 'pr-3',
              error && 'border-rose-500 focus:ring-rose-500 focus:border-rose-500',
              className
            )}
            {...props}
          />
          {rightIcon && (
            <div className="absolute right-3 flex items-center text-slate-400">
              {rightIcon}
            </div>
          )}
        </div>
        {helperText && (
          <p
            className={cn(
              'text-[11px]',
              error ? 'text-rose-500' : 'text-slate-400'
            )}
          >
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
export * from './type';
