import { useState, useEffect, useCallback } from 'react';
import { ThemeColor, ThemeMode } from '../types';
import { executeThemeTransition } from '../utils/themeTransition';

export const THEME_COLOR_PRESETS = [
  { id: 'frost' as const, name: '艾莎冰晶 (Elsa Frost)', color: '#06B6D4', description: '冰雪奇缘专属，阿伦黛尔冰晶蔚蓝' },
  { id: 'emerald' as const, name: '极客绿 (Emerald)', color: '#10B981', description: '经典终端科技绿，极客首选' },
  { id: 'gold' as const, name: '曜石金 (Gold)', color: '#F59E0B', description: '温润明亮，琥珀暖金尊贵质感' },
  { id: 'rose' as const, name: '绯焰红 (Crimson)', color: '#F43F5E', description: '赤霞醒目，热情活力现代风尚' },
  { id: 'blue' as const, name: '深海蓝 (Navy)', color: '#3B82F6', description: '严谨沉稳，标准 IDE 质感' },
  { id: 'violet' as const, name: '冰魄紫 (Arendelle Violet)', color: '#8B5CF6', description: '北欧极光，梦幻魔法国度' },
];

/**
 * Stateful hook to manage theme mode (Dark/Light) and theme colors with
 * circular diffusion expansion animation from click location.
 */
const safeGetStorage = (key: string): string | null => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

const safeSetStorage = (key: string, value: string): void => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota or restricted-context errors
  }
};

export function useTheme() {
  const [themeColor, setThemeColorState] = useState<ThemeColor>(() => {
    const saved = safeGetStorage('devtools_theme_color');
    if (saved === 'teal') return 'gold';
    if (saved === 'frost' || saved === 'emerald' || saved === 'gold' || saved === 'rose' || saved === 'blue' || saved === 'violet') {
      return saved as ThemeColor;
    }
    return 'frost';
  });

  const [themeMode, setThemeModeState] = useState<ThemeMode>(() => {
    const saved = safeGetStorage('devtools_theme_mode');
    if (saved === 'dark' || saved === 'light') return saved;
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return 'light';
  });

  // Apply theme attributes to document.documentElement synchronously
  const applyThemeToDOM = useCallback((mode: ThemeMode, color: ThemeColor) => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;

    root.setAttribute('data-theme', color);

    if (mode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, []);

  // Update DOM and local storage when theme state changes
  useEffect(() => {
    applyThemeToDOM(themeMode, themeColor);
    safeSetStorage('devtools_theme_color', themeColor);
    safeSetStorage('devtools_theme_mode', themeMode);
  }, [themeColor, themeMode, applyThemeToDOM]);

  // Set theme color
  const setThemeColor = useCallback((color: ThemeColor) => {
    setThemeColorState(color);
  }, []);

  // Set theme mode directly
  const setThemeMode = useCallback((mode: ThemeMode) => {
    setThemeModeState(mode);
  }, []);

  // Toggle theme mode with circular wave diffusion animation from click position
  const toggleThemeWithTransition = useCallback(
    (event?: React.MouseEvent | MouseEvent | null) => {
      const nextMode: ThemeMode = themeMode === 'dark' ? 'light' : 'dark';

      executeThemeTransition(event, () => {
        // Apply immediately inside the View Transition callback
        applyThemeToDOM(nextMode, themeColor);
        setThemeModeState(nextMode);
      });
    },
    [themeMode, themeColor, applyThemeToDOM]
  );

  return {
    themeColor,
    themeMode,
    setThemeColor,
    setThemeMode,
    toggleThemeWithTransition,
    toggleThemeMode: () => toggleThemeWithTransition(null),
    presets: THEME_COLOR_PRESETS,
  };
}
