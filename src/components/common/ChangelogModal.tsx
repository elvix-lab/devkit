import React, { useState, useEffect } from 'react';
import { Sparkles, Calendar, X, CheckCircle2, History, ChevronDown, ChevronsUpDown, Snowflake } from 'lucide-react';
import type { ChangelogItem } from '../../../scripts/plugins/versionPlugin';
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
  // 记录各版本的展开/收起状态，最新版本默认展开
  const [expandedVersions, setExpandedVersions] = useState<Record<string, boolean>>({});

  // 每次打开弹窗或获取到历史数据时，重置并确保最新版本默认展开
  useEffect(() => {
    if (isOpen && history.length > 0) {
      setExpandedVersions({
        [history[0].version]: true,
      });
    }
  }, [isOpen, history]);

  if (!isOpen) return null;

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
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200 select-none"
      onClick={onClose}
    >
      <div
        className={`relative w-full max-w-2xl max-h-[85vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200 transition-all ${
          crystalGlass
            ? 'bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl border border-white/50 dark:border-white/10 shadow-cyan-950/20'
            : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className={`px-5 py-4 border-b flex items-center justify-between shrink-0 ${
            crystalGlass
              ? 'bg-white/60 dark:bg-slate-900/60 border-white/30 dark:border-white/10 backdrop-blur-md'
              : 'border-slate-200/90 dark:border-slate-800/90 bg-slate-50/70 dark:bg-slate-900/70'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                crystalGlass
                  ? 'bg-cyan-50 dark:bg-cyan-950/60 border border-cyan-200 dark:border-cyan-800 text-cyan-600 dark:text-cyan-400 shadow-2xs'
                  : 'bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400'
              }`}
            >
              {crystalGlass ? <Snowflake className="w-5 h-5 animate-spin" style={{ animationDuration: '12s' }} /> : <History className="w-5 h-5" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-slate-900 dark:text-white text-base">
                  版本更新历史清单
                </h3>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border ${
                    crystalGlass
                      ? 'bg-cyan-100 dark:bg-cyan-950/80 text-cyan-700 dark:text-cyan-300 border-cyan-300/60 dark:border-cyan-700/60'
                      : 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border border-emerald-300/60 dark:border-emerald-700/60'
                  }`}
                >
                  当前 v{currentVersion}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {crystalGlass ? 'DevKit · 冰雪奇缘专属版本历程' : 'DevKit 迭代日志 · 自动化汇总构建'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {history.length > 1 && (
              <button
                onClick={toggleAll}
                className="hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                title={isAllExpanded ? '全部收起' : '全部展开'}
              >
                <ChevronsUpDown className="w-3.5 h-3.5" />
                <span>{isAllExpanded ? '全部收起' : '全部展开'}</span>
              </button>
            )}

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              title="关闭"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content list */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3.5">
          {history.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-sm">
              正在加载版本历史信息...
            </div>
          ) : (
            history.map((entry, idx) => {
              const isCurrent = entry.version === currentVersion;
              // 关键：最新版本 (idx === 0) 默认展开，其他版本默认收起
              const isExpanded = expandedVersions[entry.version] ?? (idx === 0);

              return (
                <div
                  key={entry.version}
                  className={`rounded-2xl border transition-all overflow-hidden ${
                    isCurrent
                      ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-200/90 dark:border-emerald-800/80 shadow-xs'
                      : 'bg-white dark:bg-slate-900/80 border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  {/* Collapsible Version Header Card */}
                  <div
                    onClick={() => toggleVersion(entry.version, isExpanded)}
                    className="p-4 sm:p-4.5 flex items-center justify-between gap-3 cursor-pointer select-none transition-colors hover:bg-slate-100/40 dark:hover:bg-slate-800/40"
                  >
                    <div className="flex items-center gap-2.5 flex-wrap min-w-0">
                      <span className="font-mono font-black text-base sm:text-lg text-slate-900 dark:text-white">
                        v{entry.version}
                      </span>
                      {isCurrent && (
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-500 text-white shadow-2xs">
                          当前版本
                        </span>
                      )}
                      {idx === 0 && !isCurrent && (
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-sky-500 text-white shadow-2xs">
                          最新
                        </span>
                      )}
                      <span className="text-xs text-slate-400 font-mono flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{entry.date}</span>
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-mono">
                        {entry.items.length} 项变更
                      </span>
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 transition-transform duration-200 ${
                          isExpanded ? 'rotate-180 text-slate-700 dark:text-slate-200' : 'rotate-0'
                        }`}
                      >
                        <ChevronDown className="w-4 h-4" />
                      </div>
                    </div>
                  </div>

                  {/* Collapsible Content */}
                  {isExpanded && (
                    <div className="px-4 pb-4 sm:px-4.5 sm:pb-4.5 pt-0 border-t border-slate-100 dark:border-slate-800/60 animate-in fade-in duration-150">
                      <h4 className="font-semibold text-xs text-slate-700 dark:text-slate-300 mt-3 mb-2.5 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
                        <span>{entry.title}</span>
                      </h4>

                      {/* Bullet points */}
                      <ul className="space-y-1.5">
                        {entry.items.map((item, itemIdx) => (
                          <li
                            key={itemIdx}
                            className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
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

        {/* Footer: 已移除左下角说明文字，仅保留简洁的操作按钮 */}
        <div className="px-5 py-3 border-t border-slate-200/80 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/50 flex items-center justify-end text-xs text-slate-500 shrink-0">
          <button
            onClick={onClose}
            className="px-5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 text-white font-semibold transition-all shadow-sm active:scale-95 cursor-pointer"
          >
            知道了
          </button>
        </div>
      </div>
    </div>
  );
};
