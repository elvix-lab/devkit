import React, { useEffect, useState, useCallback } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { AnimatePresence, motion } from 'motion/react';
import { RefreshCw, X, ChevronRight, History, Loader2, ArrowUpCircle } from 'lucide-react';
import { ChangelogModal } from './ChangelogModal';
import { useApp } from '../../context/AppContext';
import type { ChangelogItem } from '../../types';

const CURRENT_VERSION = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.2.0';

export const UpdateNotifier: React.FC = () => {
  const { t } = useApp();
  const [needRefresh, setNeedRefresh] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [isUpgrading, setIsUpgrading] = useState(false);
  const [remoteVersion, setRemoteVersion] = useState('');
  const [remoteTitle, setRemoteTitle] = useState('');
  const [changelogItems, setChangelogItems] = useState<string[]>([]);
  const [historyList, setHistoryList] = useState<ChangelogItem[]>([]);
  const [showHistoryModal, setShowHistoryModal] = useState(false);

  const {
    needRefresh: [swNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onNeedRefresh() {
      setNeedRefresh(true);
    },
  });

  useEffect(() => {
    if (swNeedRefresh) setNeedRefresh(true);
  }, [swNeedRefresh]);

  const checkVersionJson = useCallback(async () => {
    try {
      const res = await fetch(`${import.meta.env.BASE_URL}version.json?t=${Date.now()}`, {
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

        if (data.version !== CURRENT_VERSION) {
          setNeedRefresh(true);
        }
      }
    } catch (err) {
      console.error('Failed to check app version:', err);
    }
  }, []);

  useEffect(() => {
    checkVersionJson();
  }, [checkVersionJson]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        checkVersionJson();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    const timer = setInterval(checkVersionJson, 30 * 60 * 1000);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      clearInterval(timer);
    };
  }, [checkVersionJson]);

  useEffect(() => {
    const handleOpenHistory = () => {
      setShowHistoryModal(true);
    };
    window.addEventListener('devkit:open-changelog', handleOpenHistory);
    return () => window.removeEventListener('devkit:open-changelog', handleOpenHistory);
  }, []);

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

    setTimeout(() => {
      window.location.reload();
    }, 650);
  };

  return (
    <>
      <AnimatePresence>
        {needRefresh && !dismissed && (
          <motion.div
            id="update-notifier-toast"
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
            className="fixed bottom-4 right-4 z-50 w-[92vw] max-w-md select-none"
          >
            <div className="relative bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl shadow-2xl space-y-3 overflow-hidden">
              {isUpgrading && (
                <div className="absolute inset-0 bg-white/90 dark:bg-slate-950/90 backdrop-blur-sm z-30 flex flex-col items-center justify-center p-6 text-center">
                  <Loader2 className="w-6 h-6 animate-spin mb-2.5" style={{ color: 'var(--primary)' }} />
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {t('update.syncing')}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {t('update.autoReload')}
                  </p>
                </div>
              )}

              {/* Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-white"
                    style={{ backgroundColor: 'var(--primary)' }}
                  >
                    <ArrowUpCircle className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-semibold text-slate-900 dark:text-white tracking-tight">
                        {t('update.title')}
                      </h4>
                      {remoteVersion && (
                        <span className="px-1.5 py-0.5 rounded-md text-[11px] font-mono tabular-nums font-medium border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300">
                          v{remoteVersion}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                      {remoteTitle || t('update.defaultSubtitle')}
                    </p>
                  </div>
                </div>

                <button
                  id="update-dismiss-btn"
                  disabled={isUpgrading}
                  onClick={() => setDismissed(true)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors duration-150 cursor-pointer rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50"
                  title={t('update.remindLater')}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Changelog items */}
              {changelogItems.length > 0 && (
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60 space-y-1.5">
                  <ul className="space-y-1 max-h-32 overflow-y-auto pr-1">
                    {changelogItems.slice(0, 4).map((item, idx) => (
                      <li
                        key={idx}
                        className="text-xs text-slate-600 dark:text-slate-300 flex items-start gap-2 leading-relaxed"
                      >
                        <span className="font-bold shrink-0" style={{ color: 'var(--primary)' }}>•</span>
                        <span className="line-clamp-2">{item}</span>
                      </li>
                    ))}
                    {changelogItems.length > 4 && (
                      <li className="text-[11px] text-slate-400">
                        {t('update.moreItems', { count: changelogItems.length - 4 })}
                      </li>
                    )}
                  </ul>
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center justify-between gap-2 pt-0.5">
                <button
                  disabled={isUpgrading}
                  onClick={() => setShowHistoryModal(true)}
                  className="text-xs font-medium flex items-center gap-1 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 transition-colors duration-150 cursor-pointer disabled:opacity-50"
                >
                  <History className="w-3.5 h-3.5" />
                  <span>{t('update.changelog')}</span>
                  <ChevronRight className="w-3 h-3" />
                </button>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    disabled={isUpgrading}
                    onClick={() => setDismissed(true)}
                    className="px-3 py-1.5 text-xs text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors duration-150 cursor-pointer disabled:opacity-50"
                  >
                    {t('update.later')}
                  </button>
                  <button
                    id="update-upgrade-btn"
                    disabled={isUpgrading}
                    onClick={handleReload}
                    style={{ backgroundColor: 'var(--primary)' }}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 hover:brightness-105 text-white text-xs font-medium rounded-lg transition-[transform,filter] duration-150 ease-[var(--ease-out)] active:scale-[0.97] cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
                    title={t('update.now')}
                  >
                    {isUpgrading ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>{t('update.updating')}</span>
                      </>
                    ) : (
                      <>
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>{t('update.now')}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <ChangelogModal
        isOpen={showHistoryModal}
        onClose={() => setShowHistoryModal(false)}
        currentVersion={remoteVersion || CURRENT_VERSION}
        history={historyList}
      />
    </>
  );
};
