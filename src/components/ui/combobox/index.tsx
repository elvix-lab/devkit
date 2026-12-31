import React, { useEffect, useMemo, useState } from 'react';
import {
  Combobox as HeadlessCombobox,
  ComboboxButton,
  ComboboxInput,
  ComboboxOption,
  ComboboxOptions,
} from '@headlessui/react';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '../../../utils/cn';
import type { ComboboxProps } from './type';

const sizeClasses = {
  xs: 'py-1 text-[11px] rounded-md',
  sm: 'py-1.5 text-xs rounded-lg',
  md: 'py-2 text-sm rounded-xl',
};

export function Combobox<T extends string | number = string>({
  value,
  onChange,
  options,
  label,
  placeholder,
  suffix,
  inputMode,
  size = 'sm',
  disabled = false,
  parseCustomValue,
  displayValue,
  helperText,
  toggleAriaLabel = 'Toggle options',
  customHint = 'Press Enter or blur to apply custom value',
  emptyText = 'No matching options',
  wrapperClassName,
  inputClassName,
  optionsClassName,
}: ComboboxProps<T>) {
  const formatVal = (val: T) => (displayValue ? displayValue(val) : String(val));
  const [query, setQuery] = useState(formatVal(value));
  const [isEditing, setIsEditing] = useState(false);
  const [hasTyped, setHasTyped] = useState(false);

  useEffect(() => {
    if (!isEditing) {
      setQuery(formatVal(value));
    }
  }, [value, isEditing]);

  const filteredOptions = useMemo(() => {
    if (!isEditing || !hasTyped) return options;
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return options;
    return options.filter(
      (opt) =>
        String(opt.value).toLowerCase().includes(trimmed) ||
        opt.label.toLowerCase().includes(trimmed) ||
        (opt.hint && opt.hint.toLowerCase().includes(trimmed))
    );
  }, [options, query, isEditing, hasTyped]);

  const commitText = (raw: string) => {
    const exactMatch = options.find(
      (o) => String(o.value) === raw.trim() || o.label.toLowerCase() === raw.trim().toLowerCase()
    );
    if (exactMatch) {
      onChange(exactMatch.value);
      setQuery(formatVal(exactMatch.value));
      return;
    }
    if (parseCustomValue) {
      const parsed = parseCustomValue(raw);
      if (parsed !== null) {
        onChange(parsed);
        setQuery(formatVal(parsed));
        return;
      }
    }
    setQuery(formatVal(value));
  };

  return (
    <div className={cn('w-full flex flex-col gap-1', wrapperClassName)}>
      {label && (
        <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
          {label}
        </span>
      )}
      <HeadlessCombobox<T | null>
        value={value}
        immediate
        disabled={disabled}
        onChange={(next) => {
          if (next === null) return;
          setIsEditing(false);
          setHasTyped(false);
          onChange(next);
          setQuery(formatVal(next));
        }}
        onClose={() => {
          setIsEditing(false);
          setHasTyped(false);
          setQuery(formatVal(value));
        }}
      >
        <div className="relative w-full">
          <ComboboxInput
            inputMode={inputMode}
            placeholder={placeholder}
            displayValue={() => (isEditing ? query : formatVal(value))}
            onFocus={(e) => {
              setIsEditing(true);
              setHasTyped(false);
              setQuery(formatVal(value));
              e.currentTarget.select();
            }}
            onChange={(e) => {
              const raw = e.target.value;
              setIsEditing(true);
              setHasTyped(true);
              setQuery(raw);
              if (parseCustomValue) {
                const parsed = parseCustomValue(raw);
                if (parsed !== null && String(parsed) === raw.trim()) {
                  onChange(parsed);
                }
              }
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && parseCustomValue) {
                const hasExactOption = options.some((o) => String(o.value) === query.trim());
                if (filteredOptions.length === 0 || hasExactOption) {
                  commitText(query);
                  setIsEditing(false);
                  setHasTyped(false);
                  e.currentTarget.blur();
                }
              }
            }}
            onBlur={() => {
              if (isEditing) {
                commitText(query);
                setIsEditing(false);
                setHasTyped(false);
              }
            }}
            className={cn(
              'w-full pl-3 transition-[border-color,background-color,box-shadow] duration-150 ease-[var(--ease-out)]',
              suffix ? 'pr-12' : 'pr-8',
              'bg-white dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 placeholder-slate-400',
              'border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600',
              'focus:outline-none focus:ring-1 focus:ring-[var(--primary)] focus:border-[var(--primary)]',
              'disabled:opacity-60 disabled:cursor-not-allowed',
              sizeClasses[size],
              inputClassName
            )}
          />
          <div className="absolute inset-y-0 right-0 flex items-center gap-0.5 pr-1.5">
            {suffix && (
              <span className="text-[10px] font-mono text-slate-400 pointer-events-none select-none">
                {suffix}
              </span>
            )}
            <ComboboxButton
              className="p-0.5 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              aria-label={toggleAriaLabel}
            >
              <ChevronDown className="w-3.5 h-3.5" />
            </ComboboxButton>
          </div>

          <ComboboxOptions
            anchor="bottom start"
            className={cn(
              'z-50 mt-1 w-[var(--input-width)] min-w-[168px] max-h-60 overflow-auto rounded-xl p-1',
              'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-lg focus:outline-none',
              optionsClassName
            )}
          >
            {filteredOptions.length > 0 ? (
              filteredOptions.map((opt) => (
                <ComboboxOption
                  key={String(opt.value)}
                  value={opt.value}
                  className={cn(
                    'group flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs select-none cursor-pointer transition-colors',
                    'text-slate-700 dark:text-slate-200',
                    'data-focus:bg-slate-100 dark:data-focus:bg-slate-800',
                    'data-selected:font-semibold data-selected:text-[var(--primary)]'
                  )}
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="font-mono tabular-nums truncate">{opt.label}</span>
                    {opt.hint && (
                      <span className="text-[10px] text-slate-400 font-normal shrink-0">
                        {opt.hint}
                      </span>
                    )}
                  </div>
                  <Check className="w-3.5 h-3.5 shrink-0 opacity-0 group-data-selected:opacity-100" />
                </ComboboxOption>
              ))
            ) : (
              <div className="px-2.5 py-2 text-[11px] text-slate-400">
                {parseCustomValue ? customHint : emptyText}
              </div>
            )}
          </ComboboxOptions>
        </div>
      </HeadlessCombobox>
      {helperText && (
        <p className="text-[10px] text-slate-400">{helperText}</p>
      )}
    </div>
  );
}

export * from './type';
