import React from 'react';
import {
  Disclosure as HeadlessDisclosure,
  DisclosureButton,
  DisclosurePanel,
} from '@headlessui/react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../../../utils/cn';
import type { DisclosureProps } from './type';

export const Disclosure: React.FC<DisclosureProps> = ({
  title,
  defaultOpen = false,
  children,
  className,
  buttonClassName,
  panelClassName,
  triggerLabel,
  triggerIcon,
}) => {
  return (
    <HeadlessDisclosure as="div" defaultOpen={defaultOpen} className={cn('w-full', className)}>
      {({ open }) => (
        <>
          <DisclosureButton
            className={cn(
              'inline-flex items-center justify-between gap-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]',
              buttonClassName
            )}
          >
            <span className="inline-flex items-center gap-1.5 min-w-0">
              {triggerIcon && <span className="shrink-0 flex items-center">{triggerIcon}</span>}
              <span className="truncate">{title ?? triggerLabel}</span>
            </span>
            <ChevronDown
              className={cn(
                'w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform duration-150',
                open && 'rotate-180'
              )}
            />
          </DisclosureButton>
          <DisclosurePanel className={cn('mt-2', panelClassName)}>
            {children}
          </DisclosurePanel>
        </>
      )}
    </HeadlessDisclosure>
  );
};

export {
  Disclosure as Collapsible,
  DisclosureButton as HeadlessDisclosureButton,
  DisclosurePanel as HeadlessDisclosurePanel,
  HeadlessDisclosure,
};
export * from './type';
