import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { TOOL_CATEGORIES, TOOLS_LIST } from '../../tools/registry';
import { getBadgeText, getCategoryText, getToolText } from '../../i18n/tools';
import {
  Braces,
  Binary,
  ShieldCheck,
  Network,
  Palette,
  ChevronDown,
  Star,
  PanelLeftClose,
  PanelLeft,
  Search,
  Layers,
} from 'lucide-react';

interface SidebarProps {
  mobileOpen?: boolean;
  onMobileClose?: () => void;
}

const CATEGORY_META: Record<
  string,
  {
    icon: React.ComponentType<{ className?: string }>;
    iconColor: string;
  }
> = {
  format: {
    icon: Braces,
    iconColor: 'text-emerald-600 dark:text-emerald-400',
  },
  encode: {
    icon: Binary,
    iconColor: 'text-sky-600 dark:text-sky-400',
  },
  crypto: {
    icon: ShieldCheck,
    iconColor: 'text-amber-600 dark:text-amber-400',
  },
  devops: {
    icon: Network,
    iconColor: 'text-indigo-600 dark:text-indigo-400',
  },
  graphics: {
    icon: Palette,
    iconColor: 'text-rose-600 dark:text-rose-400',
  },
};

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onMobileClose }) => {
  const {
    activeToolId,
    setActiveToolId,
    favorites,
    sidebarCollapsed,
    toggleSidebar,
    crystalGlass,
    locale,
    t,
  } = useApp();

  const [sidebarFilter, setSidebarFilter] = useState('');
  const [collapsedCategories, setCollapsedCategories] = useState<Record<string, boolean>>({});

  const toggleCategory = (catId: string) => {
    setCollapsedCategories((prev) => ({
      ...prev,
      [catId]: !prev[catId],
    }));
  };

  const favoriteTools = TOOLS_LIST.filter((t) => favorites.includes(t.id));

  const filteredTools = sidebarFilter.trim()
    ? TOOLS_LIST.filter((tool) => {
        const q = sidebarFilter.toLowerCase();
        const text = getToolText(tool, locale);
        return (
          text.name.toLowerCase().includes(q) ||
          text.description.toLowerCase().includes(q) ||
          tool.name.toLowerCase().includes(q) ||
          tool.nameEn.toLowerCase().includes(q) ||
          tool.keywords.some((k) => k.toLowerCase().includes(q))
        );
      })
    : null;

  const handleSelectTool = (id: string) => {
    setActiveToolId(id);
    if (onMobileClose) onMobileClose();
  };

  const handleCategoryClick = (catId: string, catTools: typeof TOOLS_LIST) => {
    const isCategoryActive = catTools.some((t) => t.id === activeToolId);
    if (!isCategoryActive && catTools.length > 0 && collapsedCategories[catId]) {
      setCollapsedCategories((prev) => ({ ...prev, [catId]: false }));
    } else {
      toggleCategory(catId);
    }
  };

  const content = (
    <div
      className={`flex flex-col h-full select-none border-r transition-colors duration-200 ${
        crystalGlass
          ? 'bg-white/80 dark:bg-slate-900/75 border-slate-200/70 dark:border-white/10'
          : 'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800/90'
      }`}
    >
      {/* Search Filter in Sidebar */}
      {!sidebarCollapsed && (
        <div className="p-2.5 border-b border-slate-200/70 dark:border-slate-800/70">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={sidebarFilter}
              onChange={(e) => setSidebarFilter(e.target.value)}
              placeholder={t('sidebar.filterPlaceholder')}
              className="w-full pl-8 pr-7 py-1.5 text-xs rounded-lg bg-slate-50 dark:bg-slate-800/80 border border-slate-200/90 dark:border-slate-700/80 focus:outline-none focus:ring-1 focus:ring-[var(--primary)] focus:border-[var(--primary)] text-slate-800 dark:text-slate-100 placeholder-slate-400 transition-[border-color,background-color,box-shadow] duration-150"
            />
            {sidebarFilter && (
              <button
                onClick={() => setSidebarFilter('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[11px] text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0.5 cursor-pointer"
                title={t('sidebar.clearFilter')}
              >
                ✕
              </button>
            )}
          </div>
        </div>
      )}

      {/* Nav List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-3">
        {filteredTools !== null ? (
          <div>
            <div className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400 flex items-center justify-between">
              <span>{t('sidebar.results')}</span>
              <span className="font-mono tabular-nums text-[11px] text-slate-400">
                {filteredTools.length}
              </span>
            </div>
            {filteredTools.length === 0 ? (
              <div className="px-3 py-8 text-center text-xs text-slate-400">
                {t('sidebar.noMatches')}
              </div>
            ) : (
              <div className="space-y-0.5 mt-1">
                {filteredTools.map((tool) => {
                  const Icon = tool.icon;
                  const isActive = activeToolId === tool.id;
                  const toolText = getToolText(tool, locale);
                  const badgeLabel = getBadgeText(tool.badge, locale);
                  return (
                    <button
                      key={tool.id}
                      onClick={() => handleSelectTool(tool.id)}
                      className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs text-left transition-[transform,background-color,color] duration-150 ease-[var(--ease-out)] active:scale-[0.98] cursor-pointer ${
                        isActive
                          ? 'text-white font-medium'
                          : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                      }`}
                      style={isActive ? { backgroundColor: 'var(--primary)' } : undefined}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate flex-1 font-medium">{toolText.name}</span>
                      {badgeLabel && !isActive && (
                        <span className="text-[10px] font-mono text-slate-400 whitespace-nowrap shrink-0">
                          {badgeLabel}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <>
            {/* Favorites Section */}
            {favoriteTools.length > 0 && (
              <div>
                {!sidebarCollapsed ? (
                  <div className="flex items-center justify-between px-2 py-1 mb-0.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    <div className="flex items-center gap-1.5">
                      <Star className="w-3 h-3 text-amber-500 fill-current shrink-0" />
                      <span>{t('sidebar.favorites')}</span>
                    </div>
                    <span className="font-mono tabular-nums text-[11px] text-slate-400">
                      {favoriteTools.length}
                    </span>
                  </div>
                ) : (
                  <div
                    className="w-full flex justify-center py-1.5 text-amber-500"
                    title={`${t('sidebar.favorites')} (${favoriteTools.length})`}
                  >
                    <Star className="w-3.5 h-3.5 fill-current" />
                  </div>
                )}

                <div className="space-y-0.5">
                  {favoriteTools.map((tool) => {
                    const Icon = tool.icon;
                    const isActive = activeToolId === tool.id;
                    const toolText = getToolText(tool, locale);
                    const badgeLabel = getBadgeText(tool.badge, locale);
                    return (
                      <button
                        key={`fav-${tool.id}`}
                        onClick={() => handleSelectTool(tool.id)}
                        title={locale === 'en' ? toolText.name : `${toolText.name} (${tool.nameEn})`}
                        className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs text-left transition-[transform,background-color,color] duration-150 ease-[var(--ease-out)] active:scale-[0.98] cursor-pointer ${
                          sidebarCollapsed ? 'justify-center px-0' : ''
                        } ${
                          isActive
                            ? 'text-white font-medium'
                            : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                        }`}
                        style={isActive ? { backgroundColor: 'var(--primary)' } : undefined}
                      >
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        {!sidebarCollapsed && (
                          <>
                            <span className="truncate flex-1 font-medium">{toolText.name}</span>
                            {badgeLabel && !isActive && (
                              <span className="text-[10px] font-mono text-slate-400 whitespace-nowrap shrink-0">
                                {badgeLabel}
                              </span>
                            )}
                          </>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Categorized Navigation */}
            {TOOL_CATEGORIES.map((cat) => {
              const catTools = TOOLS_LIST.filter((t) => t.categoryId === cat.id);
              const isCollapsed = collapsedCategories[cat.id];
              const isCategoryActive = catTools.some((t) => t.id === activeToolId);
              const meta = CATEGORY_META[cat.id] || {
                icon: Layers,
                iconColor: 'text-slate-500 dark:text-slate-400',
              };
              const CatIcon = meta.icon;
              const catText = getCategoryText(cat, locale);

              return (
                <div key={cat.id}>
                  {!sidebarCollapsed ? (
                    <button
                      onClick={() => handleCategoryClick(cat.id, catTools)}
                      className={`w-full flex items-center justify-between px-2 py-1 mb-0.5 rounded-md text-left transition-colors duration-150 cursor-pointer ${
                        isCategoryActive
                          ? 'text-slate-900 dark:text-white'
                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 min-w-0">
                        <CatIcon className={`w-3.5 h-3.5 shrink-0 ${meta.iconColor}`} />
                        <span className="font-semibold text-[11px] tracking-wide truncate">
                          {catText.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0 ml-1">
                        <span className="text-[10px] font-mono tabular-nums text-slate-400">
                          {catTools.length}
                        </span>
                        <ChevronDown
                          className={`w-3 h-3 text-slate-400 transition-transform duration-200 ease-[var(--ease-out)] ${
                            isCollapsed ? '-rotate-90' : 'rotate-0'
                          }`}
                        />
                      </div>
                    </button>
                  ) : (
                    <div
                      className="w-full flex justify-center py-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                      onClick={() => {
                        if (catTools.length > 0) {
                          handleSelectTool(catTools[0].id);
                        }
                      }}
                      title={`${catText.name} (${catTools.length})`}
                    >
                      <CatIcon className={`w-4 h-4 ${meta.iconColor}`} />
                    </div>
                  )}

                  <AnimatePresence initial={false}>
                    {!isCollapsed && (
                      <motion.div
                        key={`cat-content-${cat.id}`}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="space-y-0.5">
                          {catTools.map((tool) => {
                            const Icon = tool.icon;
                            const isActive = activeToolId === tool.id;
                            const toolText = getToolText(tool, locale);
                            const badgeLabel = getBadgeText(tool.badge, locale);
                            return (
                              <button
                                key={tool.id}
                                onClick={() => handleSelectTool(tool.id)}
                                title={locale === 'en' ? toolText.name : `${toolText.name} (${tool.nameEn})`}
                                className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs text-left transition-[transform,background-color,color] duration-150 ease-[var(--ease-out)] active:scale-[0.98] cursor-pointer ${
                                  sidebarCollapsed ? 'justify-center px-0' : ''
                                } ${
                                  isActive
                                    ? 'text-white font-medium'
                                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                                }`}
                                style={isActive ? { backgroundColor: 'var(--primary)' } : undefined}
                              >
                                <Icon className="w-3.5 h-3.5 shrink-0" />
                                {!sidebarCollapsed && (
                                  <>
                                    <span className="truncate flex-1 font-medium">{toolText.name}</span>
                                    {badgeLabel && !isActive && (
                                      <span className="text-[10px] font-mono text-slate-400 whitespace-nowrap shrink-0">
                                        {badgeLabel}
                                      </span>
                                    )}
                                  </>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </>
        )}
      </div>

      {/* Sidebar Footer */}
      <div className="p-2 border-t border-slate-200/80 dark:border-slate-800/80">
        <button
          onClick={toggleSidebar}
          title={sidebarCollapsed ? t('sidebar.expand') : t('sidebar.collapse')}
          className="w-full hidden md:flex items-center justify-center gap-2 p-1.5 rounded-lg text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-[transform,background-color,color] duration-150 active:scale-[0.97] cursor-pointer"
        >
          {sidebarCollapsed ? (
            <PanelLeft className="w-4 h-4" />
          ) : (
            <>
              <PanelLeftClose className="w-4 h-4" />
              <span>{t('sidebar.collapse')}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={`hidden md:block shrink-0 transition-[width] duration-200 ease-[var(--ease-drawer)] ${
          sidebarCollapsed ? 'w-14' : 'w-60 lg:w-64'
        }`}
      >
        {content}
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-40 md:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
              className="fixed inset-0 bg-black/45"
              onClick={onMobileClose}
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
              className="relative w-72 max-w-[80vw] h-full shadow-2xl z-50 overflow-hidden"
            >
              {content}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
