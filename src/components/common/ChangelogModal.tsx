import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Calendar, X, CheckCircle2, History, ChevronDown, ChevronsUpDown } from 'lucide-react';
import type { ChangelogItem } from '../../types';
import { useApp } from '../../context/AppContext';

interface ChangelogModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentVersion: string;
  history?: ChangelogItem[];
}

export const ChangelogModal: React.FC<ChangelogModalProps> = ({
  isOpen,
  onClose,
  currentVersion,
  history = [],
}) => {
  const { crystalGlass } = useApp();
  const [expandedVersions, setExpandedVersions] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (isOpen && history.length > 0) {
      setExpandedVersions({
        [history[0].version]: true,
      });
    }
  }, [isOpen, history]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  const toggleVersion = (version: string, currentExpanded: boolean) => {
    setExpandedVersions((prev) => ({
      ...prev,
      [version]: !currentExpanded,
    }));
  };

  const isAllExpanded =
    history.length > 0 &&
    history.every((item, idx) => (expandedVersions[item.version] ?? idx === 0));

  const toggleAll = () => {
    const nextState = !isAllExpanded;
    const updated: Record<string, boolean> = {};
    history.forEach((item) => {
      updated[item.version] = nextState;
    });
    setExpandedVersions(updated);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 bg-slate-950/55 select-none"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            className={`relative w-full max-w-2xl max-h-[85vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden border ${
              crystalGlass
                ? 'bg-white/92 dark:bg-slate-900/90 backdrop-blur-md border-slate-200/80 dark:border-white/10'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-5 py-4 border-b border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-white shrink-0"
                  style={{ backgroundColor: 'var(--primary)' }}
                >
                  <History className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-slate-900 dark:text-white text-base tracking-[-0.02em]">
                      版本更新记录
                    </h3>
                    <span className="px-1.5 py-0.5 rounded-md text-[11px] font-mono tabular-nums font-medium border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300">
                      v{currentVersion}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    DevKit 各版本功能迭代与体验优化
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                {history.length > 1 && (
                  <button
                    onClick={toggleAll}
                    className="hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors duration-150 cursor-pointer"
                    title={isAllExpanded ? '全部收起' : '全部展开'}
                  >
                    <ChevronsUpDown className="w-3.5 h-3.5" />
                    <span>{isAllExpanded ? '全部收起' : '全部展开'}</span>
                  </button>
                )}

                <button
                  onClick={onClose}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors duration-150 cursor-pointer"
                  title="关闭"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Content list */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
              {history.length === 0 ? (
                <div className="py-12 text-center text-slate-400 text-xs">
                  暂无版本记录
                </div>
              ) : (
                history.map((entry, idx) => {
                  const isCurrent = entry.version === currentVersion;
                  const isExpanded = expandedVersions[entry.version] ?? (idx === 0);

                  return (
                    <div
                      key={entry.version}
                      className={`rounded-xl border transition-colors duration-150 overflow-hidden ${
                        isCurrent
                          ? 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-300 dark:border-slate-700'
                          : 'bg-white dark:bg-slate-900/80 border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => toggleVersion(entry.version, isExpanded)}
                        className="w-full p-4 flex items-center justify-between gap-3 cursor-pointer select-none text-left transition-colors duration-150 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                      >
                        <div className="flex items-center gap-2.5 flex-wrap min-w-0">
                          <span className="font-mono tabular-nums font-bold text-base text-slate-900 dark:text-white">
                            v{entry.version}
                          </span>
                          {isCurrent && (
                            <span
                              className="px-1.5 py-0.5 rounded text-[10px] font-medium text-white"
                              style={{ backgroundColor: 'var(--primary)' }}
                            >
                              当前
                            </span>
                          )}
                          <span className="text-xs text-slate-400 font-mono tabular-nums flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            <span>{entry.date}</span>
                          </span>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-[11px] text-slate-400 font-mono tabular-nums">
                            {entry.items.length} 项更新
                          </span>
                          <ChevronDown
                            className={`w-4 h-4 text-slate-400 transition-transform duration-200 ease-[var(--ease-out)] ${
                              isExpanded ? 'rotate-180 text-slate-700 dark:text-slate-200' : 'rotate-0'
                            }`}
                          />
                        </div>
                      </button>

                      {isExpanded && (
                        <div className="px-4 pb-4 pt-2 border-t border-slate-100 dark:border-slate-800/70">
                          <h4 className="font-medium text-xs text-slate-800 dark:text-slate-200 mb-2">
                            {entry.title}
                          </h4>

                          <ul className="space-y-1.5">
                            {entry.items.map((item, itemIdx) => (
                              <li
                                key={itemIdx}
                                className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed"
                              >
                                <CheckCircle2
                                  className="w-3.5 h-3.5 shrink-0 mt-0.5"
                                  style={{ color: 'var(--primary)' }}
                                />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer */}
            <div className="px-5 py-3 border-t border-slate-200/80 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/50 flex items-center justify-end shrink-0">
              <button
                onClick={onClose}
                style={{ backgroundColor: 'var(--primary)' }}
                className="px-4 py-1.5 rounded-lg hover:brightness-105 text-white text-xs font-medium transition-[transform,filter] duration-150 ease-[var(--ease-out)] active:scale-[0.97] cursor-pointer"
              >
                关闭
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
