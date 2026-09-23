import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { TOOL_CATEGORIES, TOOLS_LIST } from '../../tools/registry';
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
  Shield,
  Layers,
} from 'lucide-react';

interface SidebarProps {
  mobileOpen?: boolean;
  onMobileClose?: () => void;
}

// Category visual identity configuration
const CATEGORY_META: Record<
  string,
  {
    icon: React.ComponentType<{ className?: string }>;
    accentColor: string;
    iconBg: string;
    iconColor: string;
    borderActive: string;
    tagBg: string;
  }
> = {
  format: {
    icon: Braces,
    accentColor: '#10b981',
    iconBg: 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200/60 dark:border-emerald-800/60',
    iconColor: 'text-emerald-600 dark:text-emerald-400',
    borderActive: 'border-emerald-500/40 dark:border-emerald-500/40',
    tagBg: 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400',
  },
  encode: {
    icon: Binary,
    accentColor: '#0ea5e9',
    iconBg: 'bg-sky-50 dark:bg-sky-950/60 border-sky-200/60 dark:border-sky-800/60',
    iconColor: 'text-sky-600 dark:text-sky-400',
    borderActive: 'border-sky-500/40 dark:border-sky-500/40',
    tagBg: 'bg-sky-50 dark:bg-sky-950/50 text-sky-600 dark:text-sky-400',
  },
  crypto: {
    icon: ShieldCheck,
    accentColor: '#f59e0b',
    iconBg: 'bg-amber-50 dark:bg-amber-950/60 border-amber-200/60 dark:border-amber-800/60',
    iconColor: 'text-amber-600 dark:text-amber-400',
    borderActive: 'border-amber-500/40 dark:border-amber-500/40',
    tagBg: 'bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400',
  },
  devops: {
    icon: Network,
    accentColor: '#6366f1',
    iconBg: 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-200/60 dark:border-indigo-800/60',
    iconColor: 'text-indigo-600 dark:text-indigo-400',
    borderActive: 'border-indigo-500/40 dark:border-indigo-500/40',
    tagBg: 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400',
  },
  graphics: {
    icon: Palette,
    accentColor: '#ec4899',
    iconBg: 'bg-rose-50 dark:bg-rose-950/60 border-rose-200/60 dark:border-rose-800/60',
    iconColor: 'text-rose-600 dark:text-rose-400',
    borderActive: 'border-rose-500/40 dark:border-rose-500/40',
    tagBg: 'bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400',
  },
};

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onMobileClose }) => {
  const navigate = useNavigate();
  const {
    activeToolId,
    setActiveToolId,
    favorites,
    sidebarCollapsed,
    toggleSidebar,
    crystalGlass,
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
    ? TOOLS_LIST.filter(
        (t) =>
          t.name.toLowerCase().includes(sidebarFilter.toLowerCase()) ||
          t.nameEn.toLowerCase().includes(sidebarFilter.toLowerCase()) ||
          t.keywords.some((k) => k.toLowerCase().includes(sidebarFilter.toLowerCase()))
      )
    : null;

  const handleSelectTool = (id: string) => {
    setActiveToolId(id);
    if (onMobileClose) onMobileClose();
  };

  const handleCategoryClick = (catId: string, catTools: typeof TOOLS_LIST) => {
    const isCategoryActive = catTools.some((t) => t.id === activeToolId);
    if (!isCategoryActive && catTools.length > 0) {
      handleSelectTool(catTools[0].id);
      setCollapsedCategories((prev) => ({ ...prev, [catId]: false }));
    } else {
      toggleCategory(catId);
    }
  };

  const content = (
    <div
      className={`flex flex-col h-full select-none border-r transition-all duration-300 ${
        crystalGlass
          ? 'bg-white/75 dark:bg-slate-900/75 backdrop-blur-xl border-white/40 dark:border-white/10'
          : 'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800/90'
      }`}
    >
      {/* Search Filter in Sidebar */}
      {!sidebarCollapsed && (
        <div className="p-3 border-b border-slate-200/80 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/50">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={sidebarFilter}
              onChange={(e) => setSidebarFilter(e.target.value)}
              placeholder="过滤工具 (名称/拼音/关键词)..."
              className="w-full pl-8 pr-7 py-1.5 text-xs rounded-xl bg-white dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-1.5 focus:ring-emerald-500 text-slate-800 dark:text-slate-100 placeholder-slate-400 shadow-2xs transition-all"
            />
            {sidebarFilter && (
              <button
                onClick={() => setSidebarFilter('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0.5"
                title="清空搜索"
              >
                ✕
              </button>
            )}
          </div>
        </div>
      )}

      {/* Nav List */}
      <div className="flex-1 overflow-y-auto p-2.5 space-y-2.5">
        {/* Search Results if filtering */}
        {filteredTools !== null ? (
          <div>
            <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
              <span>搜索结果</span>
              <span className="font-mono text-[10px] px-1.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500">
                {filteredTools.length}
              </span>
            </div>
            {filteredTools.length === 0 ? (
              <div className="px-3 py-8 text-center text-xs text-slate-400">
                无匹配工具，请尝试不同关键词
              </div>
            ) : (
              <div className="space-y-1 mt-1.5">
                {filteredTools.map((tool) => {
                  const Icon = tool.icon;
                  const isActive = activeToolId === tool.id;
                  return (
                    <button
                      key={tool.id}
                      onClick={() => handleSelectTool(tool.id)}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-left transition-all ${
                        isActive
                          ? 'text-white font-medium shadow-sm ring-1 ring-black/10'
                          : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                      }`}
                      style={isActive ? { backgroundColor: 'var(--primary)' } : {}}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate flex-1 font-medium">{tool.name}</span>
                      {tool.badge && !isActive && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 font-mono">
                          {tool.badge}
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
              <div className="mb-2">
                {!sidebarCollapsed ? (
                  <div className="flex items-center justify-between px-2.5 py-1.5 mb-1 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/50 dark:border-amber-800/40">
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 rounded-md bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                        <Star className="w-3 h-3 fill-current" />
                      </div>
                      <span className="text-xs font-bold text-amber-700 dark:text-amber-300 tracking-tight">
                        常用收藏
                      </span>
                    </div>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-800/60 text-amber-600 dark:text-amber-400 font-semibold shadow-2xs whitespace-nowrap shrink-0 leading-none">
                      {favoriteTools.length}
                    </span>
                  </div>
                ) : (
                  <div
                    className="w-full flex justify-center py-2 text-amber-500 hover:bg-amber-50/50 dark:hover:bg-amber-950/20 rounded-xl"
                    title={`常用收藏 (${favoriteTools.length})`}
                  >
                    <Star className="w-4 h-4 fill-current" />
                  </div>
                )}

                <div className={`space-y-0.5 ${!sidebarCollapsed ? 'ml-3 pl-2.5 border-l-2 border-amber-200/60 dark:border-amber-900/40' : ''}`}>
                  {favoriteTools.map((tool) => {
                    const Icon = tool.icon;
                    const isActive = activeToolId === tool.id;
                    return (
                      <button
                        key={`fav-${tool.id}`}
                        onClick={() => handleSelectTool(tool.id)}
                        title={`${tool.name} (${tool.nameEn})`}
                        className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl text-xs text-left transition-all ${
                          sidebarCollapsed ? 'justify-center px-0' : ''
                        } ${
                          isActive
                            ? 'text-white font-medium shadow-sm'
                            : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                        }`}
                        style={isActive ? { backgroundColor: 'var(--primary)' } : {}}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        {!sidebarCollapsed && (
                          <>
                            <span className="truncate flex-1 font-medium">{tool.name}</span>
                            {tool.badge && !isActive && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-100/60 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 font-mono whitespace-nowrap shrink-0 leading-none">
                                {tool.badge}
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

            {/* Categorized List with Strong Prominent Category Cards */}
            {TOOL_CATEGORIES.map((cat) => {
              const catTools = TOOLS_LIST.filter((t) => t.categoryId === cat.id);
              const isCollapsed = collapsedCategories[cat.id];
              const isCategoryActive = catTools.some((t) => t.id === activeToolId);
              const meta = CATEGORY_META[cat.id] || {
                icon: Layers,
                accentColor: '#10b981',
                iconBg: 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700',
                iconColor: 'text-slate-600 dark:text-slate-400',
                borderActive: 'border-slate-400',
                tagBg: 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400',
              };
              const CatIcon = meta.icon;

              return (
                <div key={cat.id} className="pt-0.5">
                  {!sidebarCollapsed ? (
                    // Big prominent category header
                    <button
                      onClick={() => handleCategoryClick(cat.id, catTools)}
                      title={`点击切换到「${cat.name}」大类`}
                      className={`w-full group flex items-center justify-between p-2 rounded-xl text-left transition-all border relative overflow-hidden ${
                        isCategoryActive
                          ? 'bg-gradient-to-r from-slate-100 via-slate-50 to-white dark:from-slate-800 dark:via-slate-800/80 dark:to-slate-900 border-slate-300 dark:border-slate-700 shadow-sm'
                          : 'bg-slate-50/80 dark:bg-slate-800/40 hover:bg-slate-100/90 dark:hover:bg-slate-800/70 border-slate-200/80 dark:border-slate-800'
                      }`}
                      style={{
                        borderLeftWidth: '3.5px',
                        borderLeftColor: meta.accentColor,
                      }}
                    >
                      {/* Left: Category Icon Box & Name */}
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border shadow-2xs transition-transform group-hover:scale-105 ${meta.iconBg} ${meta.iconColor}`}
                        >
                          <CatIcon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-xs text-slate-900 dark:text-slate-100 tracking-tight truncate">
                              {cat.name}
                            </span>
                            {isCategoryActive && (
                              <span
                                className="w-1.5 h-1.5 rounded-full shrink-0 animate-pulse"
                                style={{ backgroundColor: meta.accentColor }}
                                title="当前选中的工具在此分类中"
                              />
                            )}
                          </div>
                          <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium block truncate">
                            {cat.nameEn}
                          </span>
                        </div>
                      </div>

                      {/* Right: Tool Count & Expand/Collapse Chevron */}
                      <div className="flex items-center gap-1.5 shrink-0 ml-1">
                        <span
                          className="text-[10px] font-mono px-1.5 py-0.5 rounded-full border text-slate-500 dark:text-slate-400 font-semibold shadow-2xs transition-colors"
                          style={
                            isCategoryActive
                              ? {
                                  backgroundColor: `${meta.accentColor}15`,
                                  borderColor: `${meta.accentColor}40`,
                                  color: meta.accentColor,
                                }
                              : {
                                  backgroundColor: 'rgba(255, 255, 255, 0.8)',
                                  borderColor: 'rgba(226, 232, 240, 0.8)',
                                }
                          }
                        >
                          {catTools.length}
                        </span>
                        <span
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleCategory(cat.id);
                          }}
                          title={isCollapsed ? '展开工具列表' : '收起工具列表'}
                          className="p-1 -mr-1 rounded-md hover:bg-slate-200/70 dark:hover:bg-slate-700/70 transition-colors"
                        >
                          <ChevronDown
                            className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-300 ${
                              isCollapsed ? '-rotate-90' : 'rotate-0'
                            }`}
                          />
                        </span>
                      </div>
                    </button>
                  ) : (
                    // Collapsed mode: Category Icon Stack
                    <div
                      className="w-full flex justify-center py-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                      onClick={() => {
                        if (catTools.length > 0) {
                          handleSelectTool(catTools[0].id);
                        }
                      }}
                      title={`${cat.name} (${catTools.length}个工具) - 点击切换`}
                    >
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center border shadow-2xs ${meta.iconBg} ${meta.iconColor}`}
                      >
                        <CatIcon className="w-4 h-4" />
                      </div>
                    </div>
                  )}

                  {/* Sub-tools with distinct vertical tree guide line and animated accordion */}
                  <AnimatePresence initial={false}>
                    {!isCollapsed && (
                      <motion.div
                        key={`cat-content-${cat.id}`}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.28, ease: [0.33, 1, 0.68, 1] }}
                        className="overflow-hidden"
                      >
                        <div
                          className={`space-y-0.5 mt-1 pb-1 ${
                            !sidebarCollapsed
                              ? 'ml-3.5 pl-3 border-l-2 border-slate-200 dark:border-slate-800'
                              : ''
                          }`}
                        >
                          {catTools.map((tool) => {
                            const Icon = tool.icon;
                            const isActive = activeToolId === tool.id;
                            return (
                              <button
                                key={tool.id}
                                onClick={() => handleSelectTool(tool.id)}
                                title={`${tool.name} (${tool.nameEn})`}
                                className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl text-xs text-left transition-all ${
                                  sidebarCollapsed ? 'justify-center px-0' : ''
                                } ${
                                  isActive
                                    ? 'text-white font-medium shadow-sm'
                                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                                }`}
                                style={isActive ? { backgroundColor: 'var(--primary)' } : {}}
                              >
                                <Icon className="w-4 h-4 shrink-0" />
                                {!sidebarCollapsed && (
                                  <>
                                    <span className="truncate flex-1 font-medium">{tool.name}</span>
                                    {tool.badge && !isActive && (
                                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800/80 text-slate-400 dark:text-slate-400 font-mono whitespace-nowrap shrink-0 leading-none">
                                        {tool.badge}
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
      <div className="p-2.5 border-t border-slate-200/90 dark:border-slate-800/90 bg-slate-50/70 dark:bg-slate-900/70">
        {!sidebarCollapsed && (
          <div className="p-2 mb-2 rounded-xl bg-white dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/70 text-[11px] text-slate-500 dark:text-slate-400 shadow-2xs">
            <div className="flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300 mb-0.5">
              <Shield className={`w-3.5 h-3.5 ${crystalGlass ? 'text-cyan-400' : 'text-emerald-500'}`} />
              <span>{crystalGlass ? '冰晶离线安全保障' : '纯本地计算保障'}</span>
            </div>
            <span>所有编解码与分析均在浏览器端运行</span>
          </div>
        )}

        <button
          onClick={toggleSidebar}
          title={sidebarCollapsed ? '展开边栏' : '收起边栏'}
          className="w-full hidden md:flex items-center justify-center gap-2 p-2 rounded-xl text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          {sidebarCollapsed ? (
            <PanelLeft className="w-4 h-4" />
          ) : (
            <>
              <PanelLeftClose className="w-4 h-4" />
              <span>收起边栏</span>
            </>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop & Tablet Persistent Sidebar */}
      <aside
        className={`hidden md:block shrink-0 transition-[width] duration-300 ease-in-out ${
          sidebarCollapsed ? 'w-16' : 'w-60 lg:w-64'
        }`}
      >
        {content}
      </aside>

      {/* Mobile Drawer with AnimatePresence */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-40 md:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm"
              onClick={onMobileClose}
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.26, ease: [0.2, 0, 0, 1] }}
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
