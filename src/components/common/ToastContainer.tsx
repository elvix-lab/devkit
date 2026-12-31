import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast, t } = useApp();

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm pointer-events-none">
      <AnimatePresence initial={false}>
        {toasts.map((toast) => {
          let icon = <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />;
          let borderClass = 'border-slate-200 dark:border-slate-800';

          if (toast.type === 'error') {
            icon = <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />;
            borderClass = 'border-rose-300/70 dark:border-rose-800/70';
          } else if (toast.type === 'warning') {
            icon = <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />;
            borderClass = 'border-amber-300/70 dark:border-amber-800/70';
          } else if (toast.type === 'info') {
            icon = <Info className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--primary)' }} />;
          }

          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.97 }}
              transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
              className={`pointer-events-auto flex items-start gap-2.5 px-3.5 py-3 rounded-xl border ${borderClass} bg-white dark:bg-slate-900 shadow-lg text-slate-800 dark:text-slate-100`}
            >
              {icon}
              <div className="flex-1 text-sm min-w-0">
                {toast.title && <div className="font-semibold text-xs mb-0.5">{toast.title}</div>}
                <div className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">{toast.message}</div>
              </div>
              <button
                onClick={() => removeToast(toast.id)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0.5 rounded transition-colors duration-150 active:scale-[0.95] cursor-pointer"
                aria-label={t('toast.close')}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
