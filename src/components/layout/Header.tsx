import React, { useState, useRef, useEffect } from 'react';
import { useApp, THEME_PRESETS } from '../../context/AppContext';
import {
  Search,
  Moon,
  Sun,
  Palette,
  Menu,
  Check,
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

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (paletteRef.current && !paletteRef.current.contains(e.target as Node)) {
        setPaletteOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const appVersion = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.1.0';

  return (
    <header
      className={`h-14 shrink-0 border-b z-30 px-3 sm:px-5 flex items-center justify-between gap-2 sm:gap-4 select-none transition-colors duration-200 ${
        crystalGlass
          ? 'bg-white/80 dark:bg-slate-900/75 border-slate-200/70 dark:border-white/10'
          : 'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800/90'
      }`}
    >
      {/* Left: Mobile Menu & Brand */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <button
          onClick={onMobileMenuClick}
          className="md:hidden p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0 transition-[transform,background-color,color] duration-150 ease-[var(--ease-out)] active:scale-[0.97]"
          aria-label="打开侧边栏"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-7 h-7 flex items-center justify-center shrink-0">
            <img src="/icon.svg" alt="DevKit" className="w-full h-full object-contain" />
          </div>
          <div className="flex items-baseline gap-2 min-w-0">
            <span className="font-semibold text-[15px] tracking-[-0.02em] text-slate-900 dark:text-white truncate">
              DevKit
            </span>
            <button
              onClick={() => window.dispatchEvent(new CustomEvent('devkit:open-changelog'))}
              title="查看版本更新记录"
              className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded-md text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 transition-[transform,background-color,color] duration-150 ease-[var(--ease-out)] active:scale-[0.97] cursor-pointer"
            >
              v{appVersion}
            </button>
          </div>
        </div>
      </div>

      {/* Middle: Global Command Search */}
      <div className="hidden sm:block flex-1 max-w-md mx-2">
        <button
          onClick={() => setCommandPaletteOpen(true)}
          className="w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-xs bg-slate-100/80 dark:bg-slate-800/70 border border-slate-200/90 dark:border-slate-700/80 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-[background-color,border-color,color,transform] duration-150 ease-[var(--ease-out)] active:scale-[0.99] group cursor-pointer"
        >
          <div className="flex items-center gap-2 min-w-0">
            <Search className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300 shrink-0 transition-colors duration-150" />
            <span className="truncate">搜索工具 (JSON, JWT, Cron, AES, 颜色...)</span>
          </div>
          <kbd className="inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-mono tabular-nums rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-500 shrink-0 ml-2">
            <Command className="w-2.5 h-2.5" />
            <span>K</span>
          </kbd>
        </button>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-1 shrink-0">
        <button
          onClick={() => setCommandPaletteOpen(true)}
          className="sm:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-[transform,background-color] duration-150 active:scale-[0.97] shrink-0"
          title="搜索工具"
          aria-label="搜索工具"
        >
          <Search className="w-4 h-4" />
        </button>

        {/* Theme Palette Switcher */}
        <div className="relative" ref={paletteRef}>
          <button
            onClick={() => setPaletteOpen(!paletteOpen)}
            title="主题配色"
            aria-expanded={paletteOpen}
            className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-transparent hover:border-slate-200/80 dark:hover:border-slate-700/80 transition-[transform,background-color,border-color] duration-150 ease-[var(--ease-out)] flex items-center shrink-0 active:scale-[0.97] cursor-pointer"
          >
            <Palette className="w-4 h-4" style={{ color: 'var(--primary)' }} />
          </button>

          {paletteOpen && (
            <div
              className={`absolute right-0 mt-1.5 w-68 sm:w-72 p-1.5 rounded-xl shadow-lg border origin-top-right z-50 select-none ${
                crystalGlass
                  ? 'bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-slate-200/80 dark:border-white/10'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="px-2 py-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800 mb-1">
                主题配色
              </div>
              <div className="space-y-0.5">
                {THEME_PRESETS.map((preset) => {
                  const active = themeColor === preset.id;
                  return (
                    <button
                      key={preset.id}
                      onClick={() => {
                        setThemeColor(preset.id);
                        setPaletteOpen(false);
                        showToast(`已切换至「${preset.name}」`, 'info');
                      }}
                      className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left transition-colors duration-150 cursor-pointer ${
                        active
                          ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <span
                          className="w-3.5 h-3.5 rounded-full shrink-0 ring-1 ring-black/10 dark:ring-white/15"
                          style={{ backgroundColor: preset.color }}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-medium text-slate-800 dark:text-slate-100 truncate">
                            {preset.name}
                          </div>
                          <div className="text-[11px] text-slate-400 dark:text-slate-400/90 leading-tight mt-0.5 truncate">
                            {preset.description}
                          </div>
                        </div>
                      </div>
                      {active && (
                        <Check className="w-3.5 h-3.5 shrink-0 ml-2" style={{ color: 'var(--primary)' }} />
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
          className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-transparent hover:border-slate-200/80 dark:hover:border-slate-700/80 transition-[transform,background-color,border-color] duration-150 ease-[var(--ease-out)] shrink-0 active:scale-[0.97] cursor-pointer"
        >
          {themeMode === 'dark' ? (
            <Sun className="w-4 h-4 text-amber-400" />
          ) : (
            <Moon className="w-4 h-4 text-slate-600" />
          )}
        </button>

        {/* Translucent Crystal Glass Switcher */}
        <button
          id="crystal-glass-toggle"
          onClick={toggleCrystalGlass}
          aria-pressed={crystalGlass}
          title={crystalGlass ? '关闭冰晶玻璃模式' : '开启冰晶玻璃模式'}
          className={`p-2 rounded-lg border transition-[transform,background-color,border-color,color] duration-150 ease-[var(--ease-out)] shrink-0 active:scale-[0.97] cursor-pointer ${
            crystalGlass
              ? 'text-cyan-600 dark:text-cyan-300 bg-cyan-500/10 border-cyan-500/30'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border-transparent hover:border-slate-200/80 dark:hover:border-slate-700/80'
          }`}
        >
          <Snowflake className="w-4 h-4" />
        </button>

        {/* Changelog History Modal trigger */}
        <button
          onClick={() => window.dispatchEvent(new CustomEvent('devkit:open-changelog'))}
          title="版本更新记录"
          className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-transparent hover:border-slate-200/80 dark:hover:border-slate-700/80 transition-[transform,background-color,border-color] duration-150 ease-[var(--ease-out)] shrink-0 active:scale-[0.97] cursor-pointer"
        >
          <History className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
