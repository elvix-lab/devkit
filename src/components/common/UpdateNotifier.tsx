import React, { useEffect, useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { RefreshCw, Sparkles, X } from 'lucide-react';

// 当前应用编译时的版本号（通过 Vite define 注入）
const CURRENT_VERSION = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.0.1';

export const UpdateNotifier: React.FC = () => {
  const [needRefresh, setNeedRefresh] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  // 1. PWA 机制：注册 Service Worker 并监听更新
  const {
    needRefresh: [swNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onNeedRefresh() {
      setNeedRefresh(true);
    },
  });

  // 当 SW 触发更新时同步状态
  useEffect(() => {
    if (swNeedRefresh) setNeedRefresh(true);
  }, [swNeedRefresh]);

  // 2. 轮询 / 页面可见性机制：检查 version.json（SW 的补充兜底）
  useEffect(() => {
    const checkVersionJson = async () => {
      try {
        const res = await fetch(`/version.json?t=${Date.now()}`, {
          cache: 'no-store',
        });
        if (!res.ok) return;
        const data = await res.json();

        // 如果服务器版本与本地构建版本不一致
        if (data.version && data.version !== CURRENT_VERSION) {
          setNeedRefresh(true);
        }
      } catch (err) {
        console.error('Failed to check app version:', err);
      }
    };

    // 页面切回前台时检查 (例如从其他 Tab 切回)
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        checkVersionJson();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    // 每 30 分钟定时轮询一次
    const timer = setInterval(checkVersionJson, 30 * 60 * 1000);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      clearInterval(timer);
    };
  }, []);

  // 触发刷新升级
  const handleReload = () => {
    if (swNeedRefresh) {
      updateServiceWorker(true);
    } else {
      window.location.reload();
    }
  };

  if (!needRefresh || dismissed) return null;

  return (
    <div
      id="update-notifier-toast"
      className="fixed bottom-6 right-6 z-50 animate-in fade-in slide-in-from-bottom-5 duration-300 max-w-sm"
    >
      <div className="flex items-center gap-3 bg-slate-900/95 dark:bg-slate-900/95 text-emerald-100 border border-emerald-500/40 backdrop-blur-md px-4 py-3 rounded-2xl shadow-2xl shadow-emerald-950/40">
        <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-xl shrink-0">
          <Sparkles className="w-5 h-5 animate-pulse" />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-semibold text-white truncate">发现新版本工具箱</h4>
          <p className="text-xs text-emerald-300/80 line-clamp-1">已检测到最新的功能优化与更新</p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            id="update-upgrade-btn"
            onClick={handleReload}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 text-slate-950 text-xs font-bold rounded-lg transition-all shadow-md active:scale-95 cursor-pointer"
            title="一键更新并重载"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            一键升级
          </button>
          <button
            id="update-dismiss-btn"
            onClick={() => setDismissed(true)}
            className="p-1 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer rounded-md"
            title="稍后提醒"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
