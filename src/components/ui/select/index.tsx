import React from 'react';
import {
  Listbox,
  ListboxButton,
  ListboxOption,
  ListboxOptions,
} from '@headlessui/react';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '../../../utils/cn';
import type { SelectProps } from './type';

const sizeClasses = {
  xs: 'px-2.5 py-1 text-[11px] rounded-md',
  sm: 'px-3 py-1.5 text-xs rounded-lg',
  md: 'px-3.5 py-2 text-sm rounded-xl',
};

export function Select<T extends string | number = string>({
  value,
  onChange,
  options,
  label,
  placeholder = 'Select',
  size = 'sm',
  disabled = false,
  className,
  wrapperClassName,
  buttonClassName,
  optionsClassName,
}: SelectProps<T>) {
  const selected = options.find((o) => o.value === value);

  return (
    <div className={cn('w-full flex flex-col gap-1', wrapperClassName)}>
      {label && (
        <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
          {label}
        </span>
      )}
      <Listbox value={value} onChange={onChange} disabled={disabled}>
        <div className={cn('relative w-full', className)}>
          <ListboxButton
            className={cn(
              'group w-full flex items-center justify-between gap-2 text-left transition-[border-color,background-color,box-shadow] duration-150 ease-[var(--ease-out)] cursor-pointer',
              'bg-white dark:bg-slate-800/80 text-slate-900 dark:text-slate-100',
              'border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600',
              'focus:outline-none data-focus:ring-1 data-focus:ring-[var(--primary)] data-focus:border-[var(--primary)] data-open:border-[var(--primary)] data-open:ring-1 data-open:ring-[var(--primary)]',
              'disabled:opacity-60 disabled:cursor-not-allowed',
              sizeClasses[size],
              buttonClassName
            )}
          >
            <span className={cn('truncate', !selected && 'text-slate-400')}>
              {selected ? selected.label : placeholder}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform duration-150 group-data-open:rotate-180" />
          </ListboxButton>

          <ListboxOptions
            anchor="bottom start"
            className={cn(
              'z-50 mt-1 w-[var(--button-width)] min-w-[140px] max-h-60 overflow-auto rounded-xl p-1',
              'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-lg focus:outline-none',
              optionsClassName
            )}
          >
            {options.map((option) => (
              <ListboxOption
                key={String(option.value)}
                value={option.value}
                disabled={option.disabled}
                className={cn(
                  'group flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs select-none cursor-pointer transition-colors',
                  'text-slate-700 dark:text-slate-200',
                  'data-focus:bg-slate-100 dark:data-focus:bg-slate-800',
                  'data-selected:font-semibold data-selected:text-[var(--primary)]',
                  'data-disabled:opacity-40 data-disabled:cursor-not-allowed'
                )}
              >
                <div className="min-w-0">
                  <div className="truncate">{option.label}</div>
                  {option.description && (
                    <div className="text-[10px] text-slate-400 font-normal truncate">
                      {option.description}
                    </div>
                  )}
                </div>
                <Check className="w-3.5 h-3.5 shrink-0 opacity-0 group-data-selected:opacity-100" />
              </ListboxOption>
            ))}
          </ListboxOptions>
        </div>
      </Listbox>
    </div>
  );
}

export * from './type';
