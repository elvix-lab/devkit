import React from 'react';
import { Switch } from '@headlessui/react';
import { cn } from '../../../utils/cn';
import type { ToggleSwitchProps } from './type';

export const ToggleSwitch: React.FC<ToggleSwitchProps> = ({
  checked,
  onChange,
  label,
  description,
  disabled = false,
  size = 'sm',
  className,
}) => {
  const isSm = size === 'sm';

  return (
    <div className={cn('inline-flex items-center gap-2.5', className)}>
      <Switch
        checked={checked}
        onChange={onChange}
        disabled={disabled}
        style={checked ? { backgroundColor: 'var(--primary)' } : undefined}
        className={cn(
          'relative inline-flex shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-150 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-1',
          'bg-slate-200 dark:bg-slate-700',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          isSm ? 'h-4 w-7' : 'h-5 w-9'
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            'pointer-events-none inline-block transform rounded-full bg-white shadow-xs transition duration-150 ease-in-out',
            isSm
              ? cn('h-3 w-3', checked ? 'translate-x-3' : 'translate-x-0')
              : cn('h-4 w-4', checked ? 'translate-x-4' : 'translate-x-0')
          )}
        />
      </Switch>
      {(label || description) && (
        <div className="flex flex-col leading-tight">
          {label && (
            <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
              {label}
            </span>
          )}
          {description && (
            <span className="text-[10px] text-slate-400 mt-0.5">
              {description}
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export * from './type';
