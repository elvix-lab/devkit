import React, { createContext, useContext, useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ThemeColor, ThemeMode, LayoutMode, ToastMessage } from '../types';
import { useTheme, THEME_COLOR_PRESETS } from '../hooks/useTheme';
import { TOOLS_LIST } from '../tools/registry';
import { CrystalSparkleOverlay } from '../components/common/CrystalSparkleOverlay';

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
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    themeColor,
    themeMode,
    setThemeColor,
    setThemeMode,
    toggleThemeWithTransition,
  } = useTheme();

  const [activeToolId, setActiveToolIdState] = useState<string>(() => {
    return localStorage.getItem('devtools_active_tool') || 'json-formatter';
  });

  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('devtools_favorites');
      return saved ? JSON.parse(saved) : ['json-formatter', 'jwt-debugger', 'hash-calculator', 'timestamp-converter', 'qrcode-tool'];
    } catch {
      return ['json-formatter', 'jwt-debugger', 'hash-calculator'];
    }
  });

  const [recentTools, setRecentTools] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('devtools_recents');
      return saved ? JSON.parse(saved) : ['json-formatter', 'jwt-debugger'];
    } catch {
      return ['json-formatter'];
    }
  });

  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    return localStorage.getItem('devtools_sidebar_collapsed') === 'true';
  });

  const [layoutMode, setLayoutModeState] = useState<LayoutMode>(() => {
    return (localStorage.getItem('devtools_layout_mode') as LayoutMode) || 'split';
  });

  // iOS 26 水晶玻璃拟物态 UI 开关与冰雪奇缘 Sparkle 特效
  const [crystalGlass, setCrystalGlass] = useState<boolean>(() => {
    return localStorage.getItem('devtools_crystal_glass') === 'true';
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
      const target = localStorage.getItem('devtools_active_tool') || 'json-formatter';
      navigate(`/tools/${target}`, { replace: true });
    }
  }, [location.pathname, navigate]);

  useEffect(() => {
    localStorage.setItem('devtools_active_tool', activeToolId);
  }, [activeToolId]);

  useEffect(() => {
    localStorage.setItem('devtools_favorites', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem('devtools_recents', JSON.stringify(recentTools));
  }, [recentTools]);

  useEffect(() => {
    localStorage.setItem('devtools_sidebar_collapsed', String(sidebarCollapsed));
  }, [sidebarCollapsed]);

  useEffect(() => {
    localStorage.setItem('devtools_layout_mode', layoutMode);
  }, [layoutMode]);

  // 同步 crystal-glass 类名至 html 标签
  useEffect(() => {
    localStorage.setItem('devtools_crystal_glass', String(crystalGlass));
    if (crystalGlass) {
      document.documentElement.classList.add('crystal-glass');
    } else {
      document.documentElement.classList.remove('crystal-glass');
    }
  }, [crystalGlass]);

  const toggleCrystalGlass = () => {
    // 触发冰雪奇缘水晶变身 Sparkle 特效
    setSparkleActive(true);
    setCrystalGlass((prev) => {
      const next = !prev;
      if (next) {
        // 自动适配冰雪奇缘专属「艾莎冰晶」主题色
        setThemeColor('frost');
      }
      setTimeout(() => {
        showToast(
          next ? '❄️ 已开启「冰雪奇缘 · 水晶玻璃」主题全域浸润' : '已切换为高对比度极简工程模式',
          'success',
          next ? 'Frozen Crystal Theme' : 'Standard Mode'
        );
      }, 300);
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
