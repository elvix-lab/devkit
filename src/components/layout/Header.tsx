import React, { useState, useRef, useEffect } from 'react';
import { useApp, THEME_PRESETS } from '../../context/AppContext';
import { Badge } from '../ui/badge';
import {
  Search,
  Moon,
  Sun,
  Palette,
  Github,
  Menu,
  Check,
  ShieldCheck,
  Sparkles,
  Command,
  History,
  Snowflake,
} from 'lucide-react';

export const Header: React.FC<{ onMobileMenuClick?: () => void }> = ({ onMobileMenuClick }) => {
  const {
    themeColor,
    setThemeColor,
    themeMode,
    toggleThemeMode,
    crystalGlass,
    toggleCrystalGlass,
    setCommandPaletteOpen,
    showToast,
  } = useApp();

  const [paletteOpen, setPaletteOpen] = useState(false);
  const paletteRef = useRef<HTMLDivElement>(null);

  // Close palette on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (paletteRef.current && !paletteRef.current.contains(e.target as Node)) {
        setPaletteOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header
      className={`h-14 sm:h-16 shrink-0 border-b z-30 px-3 sm:px-5 md:px-6 flex items-center justify-between gap-2 sm:gap-4 select-none transition-all duration-300 ${
        crystalGlass
          ? 'bg-white/75 dark:bg-slate-900/75 backdrop-blur-xl border-white/40 dark:border-white/10 shadow-xs'
          : 'bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-slate-200/90 dark:border-slate-800/90'
      }`}
    >
      {/* Left: Mobile Menu & Brand */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <button
          onClick={onMobileMenuClick}
          className="md:hidden p-1.5 sm:p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0 transition-colors active:scale-95"
          aria-label="打开侧边栏"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
          <div
            className="relative w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center shrink-0 transition-transform active:scale-95"
          >
            <img src="/icon.svg" alt="DevKit Logo" className="w-full h-full object-contain" />
            {crystalGlass && (
              <span className="absolute -top-1 -right-1 text-[11px] select-none animate-spin" style={{ animationDuration: '8s' }}>
                ❄️
              </span>
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="font-bold text-sm sm:text-base tracking-tight text-slate-900 dark:text-white truncate flex items-center gap-1">
                <span>DevKit</span>
                {crystalGlass && (
                  <span className="hidden xl:inline text-[11px] font-medium text-cyan-500 dark:text-cyan-300 font-sans">
                    · 冰雪之境
                  </span>
                )}
              </span>
              <button
                onClick={() => window.dispatchEvent(new CustomEvent('devkit:open-changelog'))}
                title="点击查看版本更新历史与变更清单"
                className={`hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold transition-all cursor-pointer shadow-2xs ${
                  crystalGlass
                    ? 'bg-cyan-500/15 dark:bg-cyan-500/25 text-cyan-600 dark:text-cyan-300 border border-cyan-400/40 hover:bg-cyan-500/25'
                    : 'bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/20 dark:hover:bg-emerald-500/30'
                }`}
              >
                {crystalGlass && <Snowflake className="w-2.5 h-2.5 animate-pulse text-cyan-400" />}
                <span>{typeof __APP_VERSION__ !== 'undefined' ? `v${__APP_VERSION__}` : 'v1.0.2'}</span>
              </button>
            </div>
            <p className="text-[11px] text-slate-400 hidden lg:block truncate leading-none mt-0.5">
              {crystalGlass ? '冰雪水晶奇缘 · 纯前端离线安全极速' : '程序员在线工具箱 · 纯前端安全极速'}
            </p>
          </div>
        </div>
      </div>

      {/* Middle: Global Search trigger (Tablet & Desktop) */}
      <div className="hidden sm:block flex-1 max-w-md mx-2">
        <button
          onClick={() => setCommandPaletteOpen(true)}
          className="w-full flex items-center justify-between px-3 py-1.5 sm:py-2 rounded-xl text-xs bg-slate-100/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all shadow-2xs group"
        >
          <div className="flex items-center gap-2 min-w-0">
            <Search className="w-4 h-4 text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200 shrink-0 transition-colors" />
            <span className="truncate">搜索工具 (如 JSON, JWT, Cron, AES, 颜色...)</span>
          </div>
          <kbd className="inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-mono rounded-md bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-500 shrink-0 ml-2">
            <Command className="w-3 h-3" />
            <span>K</span>
          </kbd>
        </button>
      </div>

      {/* Right Actions: Theme color presets, Dark/Light mode, Info, GitHub */}
      <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
        {/* Mobile Search Trigger Button */}
        <button
          onClick={() => setCommandPaletteOpen(true)}
          className="sm:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-transparent hover:border-slate-200 dark:hover:border-slate-700 transition-colors shrink-0 active:scale-95"
          title="搜索工具"
          aria-label="搜索工具"
        >
          <Search className="w-4 h-4" />
        </button>

        {/* Safe privacy pill */}
        <div className="hidden xl:flex">
          <Badge variant="success" size="md" className="gap-1.5 font-normal">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>无后端·数据零泄露</span>
          </Badge>
        </div>

        {/* Theme Palette Switcher */}
        <div className="relative" ref={paletteRef}>
          <button
            onClick={() => setPaletteOpen(!paletteOpen)}
            title="选择主色调风格"
            className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-transparent hover:border-slate-200 dark:hover:border-slate-700 transition-colors flex items-center gap-1 shrink-0 active:scale-95"
          >
            <Palette className="w-4 h-4" style={{ color: 'var(--primary)' }} />
          </button>

          {paletteOpen && (
            <div
              className={`absolute right-0 mt-2 w-72 sm:w-80 p-2.5 rounded-2xl shadow-xl border z-50 animate-in fade-in zoom-in-95 select-none ${
                crystalGlass
                  ? 'bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-white/60 dark:border-white/10 shadow-2xl'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 px-1.5 pt-1 pb-2 mb-1 border-b border-slate-100 dark:border-slate-800/80">
                <Sparkles className="w-3.5 h-3.5" style={{ color: 'var(--primary)' }} />
                <span>品牌主题色彩 ({THEME_PRESETS.length} 种预设)</span>
              </div>
              <div className="space-y-1">
                {THEME_PRESETS.map((preset) => {
                  const active = themeColor === preset.id;
                  const isFrost = preset.id === 'frost';
                  return (
                    <button
                      key={preset.id}
                      onClick={() => {
                        setThemeColor(preset.id);
                        setPaletteOpen(false);
                        showToast(`已切换至「${preset.name}」主题`, 'info');
                      }}
                      className={`w-full flex items-center justify-between p-2 rounded-xl text-left transition-all ${
                        active
                          ? 'bg-slate-100/90 dark:bg-slate-800/90 ring-1 ring-slate-200/80 dark:ring-slate-700/80'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <span
                          className="w-4 h-4 rounded-full shadow-2xs shrink-0 ring-1 ring-black/10 dark:ring-white/10"
                          style={{ backgroundColor: preset.color }}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-800 dark:text-slate-100">
                            <span className="truncate">{preset.name}</span>
                            {isFrost && (
                              <span className="px-1.5 py-0.5 rounded-full text-[9px] font-semibold bg-cyan-100 dark:bg-cyan-950/80 text-cyan-700 dark:text-cyan-300 border border-cyan-300/70 dark:border-cyan-700/70 shrink-0 whitespace-nowrap leading-none">
                                ❄️ 冰雪
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-400 dark:text-slate-400/90 leading-tight mt-0.5 truncate">
                            {preset.description}
                          </div>
                        </div>
                      </div>
                      {active && (
                        <Check className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0 ml-2" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Dark / Light toggle */}
        <button
          id="theme-mode-toggle"
          onClick={(e) => toggleThemeMode(e)}
          title={themeMode === 'dark' ? '切换为浅色模式' : '切换为深色模式'}
          className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-transparent hover:border-slate-200 dark:hover:border-slate-700 transition-colors shrink-0 active:scale-95 cursor-pointer"
        >
          {themeMode === 'dark' ? (
            <Sun className="w-4 h-4 text-amber-400 transition-transform duration-200 hover:rotate-45" />
          ) : (
            <Moon className="w-4 h-4 text-slate-600 transition-transform duration-200 hover:-rotate-12" />
          )}
        </button>

        {/* Crystal Glass (iOS 26 玻璃质感) Switcher */}
        <button
          id="crystal-glass-toggle"
          onClick={toggleCrystalGlass}
          title={crystalGlass ? '已开启：iOS 26 冰雪水晶玻璃模式 (点击切换为高对比度极简模式)' : '开启：iOS 26 冰雪水晶玻璃模式 (点击体验冰雪奇缘特效)'}
          className={`relative p-2 rounded-xl border transition-all shrink-0 active:scale-95 cursor-pointer ${
            crystalGlass
              ? 'bg-gradient-to-tr from-cyan-400/20 via-sky-300/30 to-violet-400/20 text-cyan-600 dark:text-cyan-300 border-cyan-400/50 dark:border-cyan-400/40 shadow-sm shadow-cyan-500/25 ring-1 ring-cyan-400/30'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border-transparent hover:border-slate-200 dark:hover:border-slate-700'
          }`}
        >
          <Sparkles className={`w-4 h-4 transition-transform ${crystalGlass ? 'text-cyan-500 dark:text-cyan-300 scale-110 drop-shadow-[0_0_6px_rgba(34,211,238,0.7)]' : ''}`} />
          {crystalGlass && (
            <span className="absolute -top-0.5 -right-0.5 flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
            </span>
          )}
        </button>

        {/* Changelog History Modal trigger */}
        <button
          onClick={() => window.dispatchEvent(new CustomEvent('devkit:open-changelog'))}
          title="查看版本更新记录与发布清单"
          className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-transparent hover:border-slate-200 dark:hover:border-slate-700 transition-colors shrink-0 active:scale-95 cursor-pointer"
        >
          <History className="w-4 h-4 text-emerald-500" />
        </button>

        {/* GitHub link */}
        <a
          href="https://github.com"
          target="_blank"
          rel="noopener noreferrer"
          title="查看 GitHub 仓库"
          className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-transparent hover:border-slate-200 dark:hover:border-slate-700 transition-colors shrink-0 active:scale-95"
        >
          <Github className="w-4 h-4" />
        </a>
      </div>
    </header>
  );
};
