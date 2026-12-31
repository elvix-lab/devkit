import React, { createContext, useContext, useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ThemeColor, ThemeMode, LayoutMode, ToastMessage } from '../types';
import { useTheme, THEME_COLOR_PRESETS } from '../hooks/useTheme';
import { TOOLS_LIST } from '../tools/registry';
import { CrystalSparkleOverlay } from '../components/common/CrystalSparkleOverlay';
import {
  DEFAULT_LOCALE,
  getHtmlLang,
  normalizeLocale,
  pickLocale,
  type Locale,
  type MessageKey,
} from '../i18n';

export const THEME_PRESETS = THEME_COLOR_PRESETS;

interface AppContextType {
  activeToolId: string;
  setActiveToolId: (id: string) => void;
  themeColor: ThemeColor;
  setThemeColor: (color: ThemeColor) => void;
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  toggleThemeMode: (event?: React.MouseEvent | MouseEvent) => void;
  favorites: string[];
  toggleFavorite: (toolId: string) => void;
  isFavorite: (toolId: string) => boolean;
  recentTools: string[];
  addRecentTool: (toolId: string) => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleSidebar: () => void;
  layoutMode: LayoutMode;
  setLayoutMode: (mode: LayoutMode) => void;
  toggleLayoutMode: () => void;
  crystalGlass: boolean;
  toggleCrystalGlass: () => void;
  commandPaletteOpen: boolean;
  setCommandPaletteOpen: (open: boolean) => void;
  toasts: ToastMessage[];
  showToast: (message: string, type?: 'success' | 'info' | 'error' | 'warning', title?: string) => void;
  removeToast: (id: string) => void;
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: MessageKey, params?: Record<string, string | number>) => string;
  tr: (en: string, zh: string, ja: string) => string;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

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

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    themeColor,
    themeMode,
    setThemeColor,
    setThemeMode,
    toggleThemeWithTransition,
  } = useTheme();

  const { t: i18nT, i18n } = useTranslation();
  const locale: Locale =
    normalizeLocale(i18n.resolvedLanguage ?? i18n.language) ?? DEFAULT_LOCALE;

  const t = React.useCallback(
    (key: MessageKey, params?: Record<string, string | number>) =>
      params ? String(i18nT(key, params)) : String(i18nT(key)),
    [i18nT]
  );

  const tr = React.useCallback(
    (en: string, zh: string, ja: string) => pickLocale(locale, en, zh, ja),
    [locale]
  );

  const setLocale = React.useCallback(
    (next: Locale) => {
      void i18n.changeLanguage(next);
    },
    [i18n]
  );

  const [activeToolId, setActiveToolIdState] = useState<string>(() => {
    return safeGetStorage('devtools_active_tool') || 'json-formatter';
  });

  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = safeGetStorage('devtools_favorites');
      return saved ? JSON.parse(saved) : ['json-formatter', 'jwt-debugger', 'hash-calculator', 'timestamp-converter', 'qrcode-tool'];
    } catch {
      return ['json-formatter', 'jwt-debugger', 'hash-calculator'];
    }
  });

  const [recentTools, setRecentTools] = useState<string[]>(() => {
    try {
      const saved = safeGetStorage('devtools_recents');
      return saved ? JSON.parse(saved) : ['json-formatter', 'jwt-debugger'];
    } catch {
      return ['json-formatter'];
    }
  });

  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    return safeGetStorage('devtools_sidebar_collapsed') === 'true';
  });

  const [layoutMode, setLayoutModeState] = useState<LayoutMode>(() => {
    return (safeGetStorage('devtools_layout_mode') as LayoutMode) || 'split';
  });

  // iOS 26 水晶玻璃拟物态 UI 开关与冰雪奇缘 Sparkle 特效
  const [crystalGlass, setCrystalGlass] = useState<boolean>(() => {
    return safeGetStorage('devtools_crystal_glass') === 'true';
  });
  const [sparkleActive, setSparkleActive] = useState(false);

  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const navigate = useNavigate();
  const location = useLocation();

  // Synchronize route pathname -> activeToolId
  useEffect(() => {
    const pathname = location.pathname;
    const match = pathname.match(/^\/(?:tools\/)?([a-zA-Z0-9_-]+)/);

    if (match && match[1]) {
      const toolId = match[1];
      if (TOOLS_LIST.some((t) => t.id === toolId)) {
        setActiveToolIdState(toolId);
        setRecentTools((prev) => {
          const filtered = prev.filter((item) => item !== toolId);
          return [toolId, ...filtered].slice(0, 8);
        });
        return;
      }
    }

    // Redirect empty or unknown root route to active or default tool
    if (pathname === '/' || pathname === '') {
      const target = safeGetStorage('devtools_active_tool') || 'json-formatter';
      navigate(`/tools/${target}`, { replace: true });
    }
  }, [location.pathname, navigate]);

  useEffect(() => {
    safeSetStorage('devtools_active_tool', activeToolId);
  }, [activeToolId]);

  useEffect(() => {
    safeSetStorage('devtools_favorites', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    safeSetStorage('devtools_recents', JSON.stringify(recentTools));
  }, [recentTools]);

  useEffect(() => {
    safeSetStorage('devtools_sidebar_collapsed', String(sidebarCollapsed));
  }, [sidebarCollapsed]);

  useEffect(() => {
    safeSetStorage('devtools_layout_mode', layoutMode);
  }, [layoutMode]);

  // 同步 crystal-glass 类名至 html 标签
  useEffect(() => {
    safeSetStorage('devtools_crystal_glass', String(crystalGlass));
    if (crystalGlass) {
      document.documentElement.classList.add('crystal-glass');
    } else {
      document.documentElement.classList.remove('crystal-glass');
    }
  }, [crystalGlass]);

  useEffect(() => {
    document.documentElement.lang = getHtmlLang(locale);
    document.title = i18nT('app.title');
  }, [locale, i18nT]);

  const toggleCrystalGlass = () => {
    setSparkleActive(true);
    setCrystalGlass((prev) => {
      const next = !prev;
      if (next) {
        setThemeColor('frost');
      }
      showToast(t(next ? 'header.glassOn' : 'header.glassOff'), 'info');
      return next;
    });
  };

  // Global Keyboard shortcuts (Cmd/Ctrl + K, etc.)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setCommandPaletteOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const setActiveToolId = (id: string) => {
    setActiveToolIdState(id);
    addRecentTool(id);
    navigate(`/tools/${id}`);
  };

  const addRecentTool = (id: string) => {
    setRecentTools((prev) => {
      const filtered = prev.filter((item) => item !== id);
      return [id, ...filtered].slice(0, 8);
    });
  };

  const toggleFavorite = (toolId: string) => {
    setFavorites((prev) => {
      if (prev.includes(toolId)) {
        return prev.filter((id) => id !== toolId);
      } else {
        return [...prev, toolId];
      }
    });
  };

  const isFavorite = (toolId: string) => favorites.includes(toolId);

  const toggleSidebar = () => {
    setSidebarCollapsed((prev) => !prev);
  };

  const setLayoutMode = (mode: LayoutMode) => {
    setLayoutModeState(mode);
  };

  const toggleLayoutMode = () => {
    setLayoutModeState((prev) => (prev === 'split' ? 'vertical' : 'split'));
  };

  const showToast = (message: string, type: 'success' | 'info' | 'error' | 'warning' = 'success', title?: string) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type, title }]);
    setTimeout(() => {
      removeToast(id);
    }, 2800);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <AppContext.Provider
      value={{
        activeToolId,
        setActiveToolId,
        themeColor,
        setThemeColor,
        themeMode,
        setThemeMode,
        toggleThemeMode: toggleThemeWithTransition,
        favorites,
        toggleFavorite,
        isFavorite,
        recentTools,
        addRecentTool,
        sidebarCollapsed,
        setSidebarCollapsed,
        toggleSidebar,
        layoutMode,
        setLayoutMode,
        toggleLayoutMode,
        crystalGlass,
        toggleCrystalGlass,
        commandPaletteOpen,
        setCommandPaletteOpen,
        toasts,
        showToast,
        removeToast,
        locale,
        setLocale,
        t,
        tr,
      }}
    >
      {/* 冰雪奇缘水晶变换 Sparkle 特效全屏遮罩 */}
      <CrystalSparkleOverlay
        active={sparkleActive}
        onFinish={() => setSparkleActive(false)}
      />
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
