import React from 'react';
import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react';
import { cn } from '../../../utils/cn';
import type { ModalProps } from './type';

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  children,
  maxWidthClassName = 'max-w-2xl',
  panelClassName,
  backdropClassName,
  align = 'center',
}) => {
  return (
    <Dialog open={isOpen} onClose={onClose} className="relative z-50">
      <DialogBackdrop
        transition
        className={cn(
          'fixed inset-0 bg-slate-950/55 transition duration-150 ease-out data-closed:opacity-0',
          backdropClassName
        )}
      />
      <div
        className={cn(
          'fixed inset-0 flex justify-center p-3 sm:p-4 md:p-6 overflow-y-auto',
          align === 'top' ? 'items-start pt-[12vh]' : 'items-center'
        )}
      >
        <DialogPanel
          transition
          className={cn(
            'relative w-full max-h-[85vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden border',
            'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800',
            'transition duration-180 ease-out data-closed:scale-95 data-closed:opacity-0',
            maxWidthClassName,
            panelClassName
          )}
        >
          {children}
        </DialogPanel>
      </div>
    </Dialog>
  );
};

export { DialogTitle as ModalTitle };
export * from './type';
