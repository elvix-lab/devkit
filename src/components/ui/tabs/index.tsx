import React from 'react';
import { Tab, TabGroup, TabList } from '@headlessui/react';
import { cn } from '../../../utils/cn';
import type { TabsProps } from './type';

const sizeClasses = {
  xs: 'px-2.5 py-1 text-[11px] gap-1.5 rounded-lg',
  sm: 'px-3.5 py-1.5 text-xs gap-2 rounded-xl',
  md: 'px-4 py-2 text-sm gap-2 rounded-xl',
};

export function Tabs<T extends string = string>({
  items,
  value,
  onChange,
  variant = 'pill',
  size = 'sm',
  className,
}: TabsProps<T>) {
  const selectedIndex = Math.max(0, items.findIndex((i) => i.id === value));

  return (
    <TabGroup
      selectedIndex={selectedIndex}
      onChange={(idx) => {
        const next = items[idx];
        if (next && !next.disabled) onChange(next.id);
      }}
    >
      <TabList
        className={cn(
          'flex items-center overflow-x-auto no-scrollbar',
          variant === 'pill' ? 'gap-2' : 'gap-4 border-b border-slate-200 dark:border-slate-800',
          className
        )}
      >
        {items.map((item) => (
          <Tab
            key={item.id}
            disabled={item.disabled}
            style={
              variant === 'pill' && item.id === value
                ? { backgroundColor: 'var(--primary)' }
                : undefined
            }
            className={cn(
              'flex items-center font-semibold whitespace-nowrap shrink-0 transition-[transform,background-color,border-color,color,box-shadow] duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              sizeClasses[size],
              variant === 'pill'
                ? 'data-selected:text-white data-selected:shadow-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                : 'rounded-none border-b-2 border-transparent pb-2 px-1 data-selected:border-[var(--primary)] data-selected:text-[var(--primary)] text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            )}
          >
            {item.icon && <span className="shrink-0 flex items-center">{item.icon}</span>}
            <span className="whitespace-nowrap shrink-0">{item.label}</span>
            {item.badge !== undefined && (
              <span className="text-[10px] font-mono opacity-80">{item.badge}</span>
            )}
          </Tab>
        ))}
      </TabList>
    </TabGroup>
  );
}

export * from './type';
