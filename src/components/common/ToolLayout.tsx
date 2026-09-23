import React from 'react';
import { useApp } from '../../context/AppContext';
import { ToolItem } from '../../types';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Star, RefreshCw, Trash2, Columns2, Rows2, ShieldCheck, Snowflake } from 'lucide-react';

interface ToolLayoutProps {
  tool: ToolItem;
  children: React.ReactNode;
  onClear?: () => void;
  onLoadSample?: () => void;
  extraActions?: React.ReactNode;
  statusBar?: React.ReactNode;
  showLayoutToggle?: boolean;
}

export const ToolLayout: React.FC<ToolLayoutProps> = ({
  tool,
  children,
  onClear,
  onLoadSample,
  extraActions,
  statusBar,
  showLayoutToggle = false,
}) => {
  const { isFavorite, toggleFavorite, layoutMode, toggleLayoutMode, crystalGlass } = useApp();
  const Icon = tool.icon;
  const favorite = isFavorite(tool.id);

  return (
    <div
      className={`flex flex-col h-full w-full overflow-hidden transition-colors duration-300 ${
        crystalGlass ? 'bg-transparent' : 'bg-slate-50 dark:bg-slate-950'
      }`}
    >
      {/* Tool Header */}
      <div
        className={`shrink-0 px-4 md:px-5 py-2.5 border-b shadow-2xs transition-all duration-300 ${
          crystalGlass
            ? 'bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl border-white/20 dark:border-white/10'
            : 'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800/90'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-9 h-9 rounded-xl border border-slate-200/80 dark:border-slate-800 shrink-0 text-white flex items-center justify-center shadow-2xs"
              style={{ backgroundColor: 'var(--primary)' }}
            >
              <Icon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-base font-bold tracking-tight text-slate-900 dark:text-white truncate">
                  {tool.name}
                </h1>
                <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500 hidden md:inline truncate">
                  {tool.nameEn}
                </span>
                {tool.badge && (
                  <span
                    className="px-2 py-0.5 text-[10px] font-semibold rounded-full text-white shrink-0 whitespace-nowrap leading-none"
                    style={{ backgroundColor: 'var(--primary)' }}
                  >
                    {tool.badge}
                  </span>
                )}
                <Badge
                  variant={crystalGlass ? 'info' : 'success'}
                  size="sm"
                  className={`gap-1 py-0.5 text-[10px] shrink-0 whitespace-nowrap ${
                    crystalGlass
                      ? 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 border-cyan-400/40 shadow-2xs'
                      : ''
                  }`}
                >
                  {crystalGlass ? <Snowflake className="w-3 h-3 text-cyan-400 animate-pulse" /> : <ShieldCheck className="w-3 h-3" />}
                  <span>{crystalGlass ? '冰晶离线纯前端' : '本地离线计算'}</span>
                </Badge>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 max-w-2xl truncate leading-tight mt-0.5">
                {tool.description}
              </p>
            </div>
          </div>

          {/* Action Toolbar */}
          <div className="flex items-center gap-1.5 self-start sm:self-center shrink-0 mt-0.5 sm:mt-0 flex-wrap">
            {onLoadSample && tool.sampleInput && (
              <Button
                variant="secondary"
                size="xs"
                onClick={onLoadSample}
                title="载入官方示例数据"
                leftIcon={<RefreshCw className="w-3 h-3 text-slate-500" />}
              >
                示例
              </Button>
            )}

            {onClear && (
              <Button
                variant="secondary"
                size="xs"
                onClick={onClear}
                title="清空输入与输出内容"
                className="hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:text-rose-600 dark:hover:text-rose-400"
                leftIcon={<Trash2 className="w-3 h-3" />}
              >
                清空
              </Button>
            )}

            {showLayoutToggle && (
              <Button
                variant="secondary"
                size="xs"
                onClick={toggleLayoutMode}
                title={layoutMode === 'split' ? '切换为上下布局' : '切换为左右分栏'}
                leftIcon={
                  layoutMode === 'split' ? (
                    <Rows2 className="w-3 h-3" />
                  ) : (
                    <Columns2 className="w-3 h-3" />
                  )
                }
              >
                <span className="hidden md:inline">
                  {layoutMode === 'split' ? '上下布局' : '左右分栏'}
                </span>
              </Button>
            )}

            <Button
              variant="secondary"
              size="xs"
              onClick={() => toggleFavorite(tool.id)}
              title={favorite ? '取消收藏' : '加入常用收藏'}
              className={
                favorite
                  ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border-amber-300 dark:border-amber-700'
                  : 'hover:text-amber-500'
              }
              leftIcon={
                <Star
                  className={`w-3 h-3 ${favorite ? 'fill-current text-amber-500' : ''}`}
                />
              }
            >
              <span className="hidden md:inline">{favorite ? '已收藏' : '收藏'}</span>
            </Button>

            {extraActions}
          </div>
        </div>
      </div>

      {/* Main Tool Content Pane */}
      <div className="flex-1 flex flex-col min-h-0 overflow-y-auto p-3 sm:p-4">{children}</div>

      {/* Status Bar */}
      {statusBar && (
        <div className="shrink-0 px-4 md:px-5 py-1.5 border-t border-slate-200/90 dark:border-slate-800/90 bg-white dark:bg-slate-900 text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between">
          {statusBar}
        </div>
      )}
    </div>
  );
};
