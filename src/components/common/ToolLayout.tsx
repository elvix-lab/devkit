import React from 'react';
import { useApp } from '../../context/AppContext';
import { ToolItem } from '../../types';
import { getBadgeText, getToolText } from '../../i18n/tools';
import { Button } from '../ui/button';
import { Star, RefreshCw, Trash2, Columns2, Rows2 } from 'lucide-react';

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
  const { isFavorite, toggleFavorite, layoutMode, toggleLayoutMode, crystalGlass, locale, t } = useApp();
  const Icon = tool.icon;
  const favorite = isFavorite(tool.id);
  const toolText = getToolText(tool, locale);
  const badgeLabel = getBadgeText(tool.badge, locale);

  return (
    <div
      className={`flex flex-col h-full w-full overflow-hidden transition-colors duration-200 ${
        crystalGlass ? 'bg-transparent' : 'bg-slate-50 dark:bg-slate-950'
      }`}
    >
      {/* Tool Header */}
      <div
        className={`shrink-0 px-4 md:px-5 py-2.5 border-b transition-colors duration-200 ${
          crystalGlass
            ? 'bg-white/65 dark:bg-slate-900/65 backdrop-blur-md border-slate-200/70 dark:border-white/10'
            : 'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800/90'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-8 h-8 rounded-lg shrink-0 text-white flex items-center justify-center"
              style={{ backgroundColor: 'var(--primary)' }}
            >
              <Icon className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-[15px] sm:text-base font-semibold tracking-[-0.02em] text-slate-900 dark:text-white truncate">
                  {toolText.name}
                </h1>
                {locale !== 'en' && (
                  <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500 hidden md:inline truncate">
                    {tool.nameEn}
                  </span>
                )}
                {badgeLabel && (
                  <span className="px-1.5 py-0.5 text-[10px] font-mono rounded border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 shrink-0 whitespace-nowrap leading-none">
                    {badgeLabel}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-2xl truncate leading-tight mt-0.5">
                {toolText.description}
              </p>
            </div>
          </div>

          {/* Action Toolbar */}
          <div className="flex items-center gap-1.5 self-start sm:self-center shrink-0 flex-wrap">
            {onLoadSample && tool.sampleInput && (
              <Button
                variant="secondary"
                size="xs"
                onClick={onLoadSample}
                title={t('tool.sampleTitle')}
                leftIcon={<RefreshCw className="w-3 h-3 text-slate-500" />}
              >
                {t('tool.sample')}
              </Button>
            )}

            {onClear && (
              <Button
                variant="secondary"
                size="xs"
                onClick={onClear}
                title={t('tool.clearTitle')}
                className="hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:text-rose-600 dark:hover:text-rose-400"
                leftIcon={<Trash2 className="w-3 h-3" />}
              >
                {t('tool.clear')}
              </Button>
            )}

            {showLayoutToggle && (
              <Button
                variant="secondary"
                size="xs"
                onClick={toggleLayoutMode}
                title={layoutMode === 'split' ? t('tool.switchVertical') : t('tool.switchSplit')}
                leftIcon={
                  layoutMode === 'split' ? (
                    <Rows2 className="w-3 h-3" />
                  ) : (
                    <Columns2 className="w-3 h-3" />
                  )
                }
              >
                <span className="hidden md:inline">
                  {layoutMode === 'split' ? t('tool.layoutVertical') : t('tool.layoutSplit')}
                </span>
              </Button>
            )}

            <Button
              variant="secondary"
              size="xs"
              onClick={() => toggleFavorite(tool.id)}
              title={favorite ? t('tool.removeFavorite') : t('tool.addFavorite')}
              className={
                favorite
                  ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-300/70 dark:border-amber-700/70'
                  : 'hover:text-amber-500'
              }
              leftIcon={
                <Star
                  className={`w-3 h-3 ${favorite ? 'fill-current text-amber-500' : ''}`}
                />
              }
            >
              <span className="hidden md:inline">{favorite ? t('tool.favorited') : t('tool.favorite')}</span>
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
