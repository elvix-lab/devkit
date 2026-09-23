import React, { useEffect, useState, useCallback } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { RefreshCw, Sparkles, X, ChevronRight, CheckCircle2, History, Loader2 } from 'lucide-react';
import { ChangelogModal } from './ChangelogModal';
import type { ChangelogItem } from '../../../scripts/plugins/versionPlugin';

// 当前应用编译时的本地版本号（通过 Vite define 注入）
const CURRENT_VERSION = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.1.0';

export const UpdateNotifier: React.FC = () => {
  const [needRefresh, setNeedRefresh] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [isUpgrading, setIsUpgrading] = useState(false);
  const [remoteVersion, setRemoteVersion] = useState('');
  const [remoteTitle, setRemoteTitle] = useState('');
  const [changelogItems, setChangelogItems] = useState<string[]>([]);
  const [historyList, setHistoryList] = useState<ChangelogItem[]>([]);
  const [showHistoryModal, setShowHistoryModal] = useState(false);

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

  // 检查服务端版本与更新日志
  const checkVersionJson = useCallback(async () => {
    try {
      const res = await fetch(`/version.json?t=${Date.now()}`, {
        cache: 'no-store',
      });
      if (!res.ok) return;
      const data = await res.json();

      if (data.history && Array.isArray(data.history)) {
        setHistoryList(data.history);
      }

      if (data.version) {
        setRemoteVersion(data.version);
        if (data.title) setRemoteTitle(data.title);
        if (data.changelog && Array.isArray(data.changelog)) {
          setChangelogItems(data.changelog);
        }

        // 如果服务器版本与本地构建版本不一致，激活更新提示
        if (data.version !== CURRENT_VERSION) {
          setNeedRefresh(true);
        }
      }
    } catch (err) {
      console.error('Failed to check app version:', err);
    }
  }, []);

  // 页面加载时拉取一次历史信息供随时查看
  useEffect(() => {
    checkVersionJson();
  }, [checkVersionJson]);

  // 2. 页面可见性检查 (用户从其他标签页切回当前 Tab)
  useEffect(() => {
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
  }, [checkVersionJson]);

  // 监听全局打开更新历史事件（例如从 Header 或 Footer 点击版本号打开）
  useEffect(() => {
    const handleOpenHistory = () => {
      setShowHistoryModal(true);
    };
    window.addEventListener('devkit:open-changelog', handleOpenHistory);
    return () => window.removeEventListener('devkit:open-changelog', handleOpenHistory);
  }, []);

  // 触发刷新升级，附带流畅 Loading 状态与加载过渡动画
  const handleReload = () => {
    if (isUpgrading) return;
    setIsUpgrading(true);

    try {
      if (swNeedRefresh) {
        updateServiceWorker(true);
      }
    } catch (e) {
      console.warn('SW update error:', e);
    }

    // 延迟 700ms 平滑执行页面重载，让用户明确感知升级过程而非干等或误以为无反应
    setTimeout(() => {
      window.location.reload();
    }, 750);
  };

  return (
    <>
      {/* 升级提醒卡片 (浮动于右下角) */}
      {needRefresh && !dismissed && (
        <div
          id="update-notifier-toast"
          className="fixed bottom-5 right-5 z-50 animate-in fade-in slide-in-from-bottom-5 duration-300 w-[92vw] max-w-md select-none"
        >
          <div className="relative bg-slate-900/95 dark:bg-slate-900/95 text-slate-100 border border-emerald-500/50 backdrop-blur-xl p-4 sm:p-5 rounded-3xl shadow-2xl shadow-emerald-950/60 space-y-3.5 overflow-hidden">
            {/* Loading 升级中全卡片遮罩与动态进度条 */}
            {isUpgrading && (
              <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-md z-30 flex flex-col items-center justify-center p-6 text-center animate-in fade-in duration-200">
                <div className="relative mb-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                    <Loader2 className="w-6 h-6 animate-spin text-emerald-400" />
                  </div>
                  <Sparkles className="w-4 h-4 text-emerald-300 absolute -top-1 -right-1 animate-pulse" />
                </div>
                <h4 className="text-sm font-bold text-white mb-1">
                  正在升级并载入新版本资源...
                </h4>
                <p className="text-xs text-emerald-300/80 mb-3">
                  正在同步更新离线缓存与应用包，页面即将自动刷新
                </p>
                {/* Shimmering progress bar */}
                <div className="w-48 h-1.5 bg-slate-800 rounded-full overflow-hidden relative">
                  <div className="h-full bg-gradient-to-r from-emerald-500 via-teal-300 to-emerald-400 rounded-full animate-pulse w-full" />
                </div>
              </div>
            )}

            {/* Top Bar */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0">
                  <Sparkles className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold text-white tracking-tight">
                      发现新版本工具箱
                    </h4>
                    {remoteVersion && (
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-mono font-bold bg-emerald-500 text-slate-950 shadow-xs">
                        v{remoteVersion}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {remoteTitle || '全新特性与性能优化已就绪'}
                  </p>
                </div>
              </div>

              <button
                id="update-dismiss-btn"
                disabled={isUpgrading}
                onClick={() => setDismissed(true)}
                className="p-1.5 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer rounded-lg hover:bg-slate-800 disabled:opacity-50"
                title="稍后提醒"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Changelog items list */}
            {changelogItems.length > 0 && (
              <div className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800/80 space-y-2">
                <div className="text-[11px] font-semibold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>本次更新内容清单:</span>
                </div>
                <ul className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                  {changelogItems.slice(0, 4).map((item, idx) => (
                    <li
                      key={idx}
                      className="text-xs text-slate-300 flex items-start gap-1.5 leading-relaxed"
                    >
                      <span className="text-emerald-400 font-bold shrink-0">•</span>
                      <span className="line-clamp-2">{item}</span>
                    </li>
                  ))}
                  {changelogItems.length > 4 && (
                    <li className="text-[11px] text-slate-400 italic">
                      + 另有 {changelogItems.length - 4} 项细节体验优化...
                    </li>
                  )}
                </ul>
              </div>
            )}

            {/* Bottom Actions */}
            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                disabled={isUpgrading}
                onClick={() => setShowHistoryModal(true)}
                className="text-xs text-emerald-400 hover:text-emerald-300 font-medium flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-50"
              >
                <History className="w-3.5 h-3.5" />
                <span>查看完整历史清单</span>
                <ChevronRight className="w-3 h-3" />
              </button>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  disabled={isUpgrading}
                  onClick={() => setDismissed(true)}
                  className="px-3 py-1.5 text-xs text-slate-400 hover:text-slate-200 rounded-xl hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-50"
                >
                  稍后
                </button>
                <button
                  id="update-upgrade-btn"
                  disabled={isUpgrading}
                  onClick={handleReload}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 text-slate-950 text-xs font-bold rounded-xl transition-all shadow-md active:scale-95 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
                  title="立即更新"
                >
                  {isUpgrading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>正在更新...</span>
                    </>
                  ) : (
                    <>
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>一键升级</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 完整版本历史清单弹窗 */}
      <ChangelogModal
        isOpen={showHistoryModal}
        onClose={() => setShowHistoryModal(false)}
        currentVersion={remoteVersion || CURRENT_VERSION}
        history={historyList}
      />
    </>
  );
};
