import React, { useState, useEffect } from 'react';
import { ToolLayout } from '../../components/common/ToolLayout';
import { TOOLS_LIST } from '../registry';
import { useApp } from '../../context/AppContext';
import { copyTextToClipboard } from '../../utils/clipboard';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import 'dayjs/locale/zh-cn';
import 'dayjs/locale/ja';
import { Copy, Pause, Play, RefreshCw, Clock, ArrowRightLeft } from 'lucide-react';

dayjs.extend(relativeTime);
dayjs.extend(utc);
dayjs.extend(timezone);

const toolMeta = TOOLS_LIST.find((t) => t.id === 'timestamp-converter')!;

export const TimestampTool: React.FC = () => {
  const { showToast, tr, locale } = useApp();
  const dayjsLocale = locale === 'zh' ? 'zh-cn' : locale === 'ja' ? 'ja' : 'en';

  // Current live clock state
  const [currentTs, setCurrentTs] = useState<number>(Date.now());
  const [isRunning, setIsRunning] = useState(true);

  // Convert Timestamp to Date State
  const [tsInput, setTsInput] = useState<string>(Math.floor(Date.now() / 1000).toString());
  const [tsUnit, setTsUnit] = useState<'s' | 'ms'>('s');
  const [tsResult, setTsResult] = useState<{
    local: string;
    utc: string;
    iso: string;
    relative: string;
  } | null>(null);

  // Convert Date to Timestamp State
  const [dateInput, setDateInput] = useState<string>(
    dayjs().format('YYYY-MM-DD HH:mm:ss')
  );
  const [dateResult, setDateResult] = useState<{ s: number; ms: number } | null>(null);

  // Real-time ticking clock
  useEffect(() => {
    if (!isRunning) return;
    const timer = setInterval(() => {
      setCurrentTs(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, [isRunning]);

  // Handle Timestamp -> Date conversion
  const handleConvertTimestamp = (val = tsInput, unit = tsUnit) => {
    const trimmed = val.trim();
    if (!trimmed) {
      setTsResult(null);
      return;
    }
    const num = Number(trimmed);
    if (!Number.isFinite(num)) {
      setTsResult(null);
      return;
    }
    const ms = unit === 's' ? num * 1000 : num;
    if (!Number.isFinite(ms) || Math.abs(ms) > 8.64e15) {
      setTsResult(null);
      return;
    }
    const d = dayjs(ms).locale(dayjsLocale);
    if (!d.isValid()) {
      setTsResult(null);
      return;
    }

    setTsResult({
      local: d.format('YYYY-MM-DD HH:mm:ss'),
      utc: d.utc().format('YYYY-MM-DD HH:mm:ss') + ' UTC',
      iso: d.toISOString(),
      relative: d.fromNow(),
    });
  };

  // Handle Date -> Timestamp conversion
  const handleConvertDate = (val = dateInput) => {
    const d = dayjs(val.trim());
    if (!d.isValid()) {
      setDateResult(null);
      return;
    }
    setDateResult({
      s: d.unix(),
      ms: d.valueOf(),
    });
  };

  useEffect(() => {
    handleConvertTimestamp(tsInput, tsUnit);
  }, [tsInput, tsUnit, dayjsLocale]);

  useEffect(() => {
    handleConvertDate(dateInput);
  }, [dateInput]);

  const handleCopy = async (text: string | number, label: string) => {
    const ok = await copyTextToClipboard(String(text));
    if (ok) {
      showToast(tr(`Copied ${label}`, `已复制 ${label}`, `${label}をコピーしました`));
    } else {
      showToast(tr('Copy failed, please copy manually', '复制失败，请手动复制', 'コピーに失敗しました。手動でコピーしてください'), 'error');
    }
  };

  return (
    <ToolLayout
      tool={toolMeta}
      onClear={() => {
        setTsInput('');
        setTsResult(null);
      }}
      onLoadSample={() => {
        setTsInput(Math.floor(Date.now() / 1000).toString());
        setDateInput(dayjs().format('YYYY-MM-DD HH:mm:ss'));
      }}
      statusBar={
        <div className="flex items-center gap-4 flex-wrap">
          <span>{tr('Seconds:', '当前秒级:', '秒:')} {Math.floor(currentTs / 1000)}</span>
          <span>{tr('Milliseconds:', '毫秒级:', 'ミリ秒:')} {currentTs}</span>
          <span>{tr('Timezone:', '本地时区:', 'タイムゾーン:')} {Intl.DateTimeFormat().resolvedOptions().timeZone}</span>
        </div>
      }
    >
      <div className="flex flex-col h-full gap-4">
        {/* Live Clock Banner */}
        <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[rgba(var(--primary-rgb),0.12)] text-[var(--primary)]">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-slate-400">{tr('Current Unix Timestamp (Local Clock)', '当前实时 Unix 时间戳 (Local System Clock)', '現在の Unix タイムスタンプ')}</div>
              <div className="flex items-baseline gap-3 mt-0.5">
                <span className="font-mono text-xl font-bold text-slate-900 dark:text-white tracking-wider">
                  {Math.floor(currentTs / 1000)}
                  <span className="text-xs font-normal text-slate-400 ml-1">{tr('s', '秒 (s)', '秒 (s)')}</span>
                </span>
                <span className="font-mono text-sm text-slate-500 dark:text-slate-400">
                  {currentTs}
                  <span className="text-[10px] font-normal text-slate-400 ml-1">{tr('ms', '毫秒 (ms)', 'ミリ秒 (ms)')}</span>
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
            <button
              onClick={() => setIsRunning(!isRunning)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0 transition-colors"
            >
              {isRunning ? (
                <>
                  <Pause className="w-3.5 h-3.5 shrink-0" />
                  <span>{tr('Pause', '暂停', '一時停止')}</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 text-[var(--primary)] shrink-0" />
                  <span>{tr('Resume', '开始', '再開')}</span>
                </>
              )}
            </button>
            <button
              onClick={() => handleCopy(Math.floor(currentTs / 1000), tr('Unix seconds', '秒级时间戳', '秒タイムスタンプ'))}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-white shadow-xs whitespace-nowrap shrink-0"
              style={{ backgroundColor: 'var(--primary)' }}
            >
              <Copy className="w-3.5 h-3.5 shrink-0" />
              <span>{tr('Copy seconds', '复制当前秒', '現在秒をコピー')}</span>
            </button>
          </div>
        </div>

        {/* Two conversion columns */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1">
          {/* Section 1: Timestamp to Date */}
          <div className="flex flex-col bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden p-4 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="font-semibold text-xs text-slate-800 dark:text-slate-100">
                {tr('1. Unix Timestamp ➔ Local / UTC Date', '1. Unix 时间戳 ➔ 本地时间 / UTC', '1. Unix タイムスタンプ ➔ 日時')}
              </span>
              <div className="inline-flex rounded-lg p-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs">
                <button
                  onClick={() => setTsUnit('s')}
                  className={`px-2 py-0.5 rounded transition-colors ${
                    tsUnit === 's'
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white font-medium shadow-xs'
                      : 'text-slate-500'
                  }`}
                >
                  {tr('Seconds (10 digits)', '秒 (10位)', '秒 (10桁)')}
                </button>
                <button
                  onClick={() => setTsUnit('ms')}
                  className={`px-2 py-0.5 rounded transition-colors ${
                    tsUnit === 'ms'
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white font-medium shadow-xs'
                      : 'text-slate-500'
                  }`}
                >
                  {tr('Milliseconds (13 digits)', '毫秒 (13位)', 'ミリ秒 (13桁)')}
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={tsInput}
                onChange={(e) => setTsInput(e.target.value)}
                placeholder={tr('Enter timestamp...', '输入时间戳...', 'タイムスタンプを入力...')}
                className="flex-1 px-3 py-2 text-sm font-mono rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-1 focus:ring-[var(--primary)] text-slate-900 dark:text-white"
              />
              <button
                onClick={() => setTsInput(Math.floor(Date.now() / (tsUnit === 's' ? 1000 : 1)).toString())}
                className="px-3 py-2 rounded-lg text-xs bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors shrink-0"
              >
                {tr('Now', '当前时刻', '現在時刻')}
              </button>
            </div>

            {tsResult ? (
              <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40">
                  <div>
                    <span className="text-slate-400 block text-[11px]">{tr('Local Time', '本地时间 (Local)', 'ローカル時刻')}</span>
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-100">
                      {tsResult.local}
                    </span>
                  </div>
                  <button
                    onClick={() => handleCopy(tsResult.local, tr('local time', '本地时间', 'ローカル時刻'))}
                    className="p-1 text-slate-400 hover:text-[var(--primary)]"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40">
                  <div>
                    <span className="text-slate-400 block text-[11px]">{tr('UTC Time', '世界标准时间 (UTC)', '協定世界時 (UTC)')}</span>
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-100">
                      {tsResult.utc}
                    </span>
                  </div>
                  <button
                    onClick={() => handleCopy(tsResult.utc, tr('UTC time', 'UTC 时间', 'UTC 時刻'))}
                    className="p-1 text-slate-400 hover:text-[var(--primary)]"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40">
                  <div>
                    <span className="text-slate-400 block text-[11px]">{tr('ISO 8601', 'ISO 8601 格式', 'ISO 8601 形式')}</span>
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-100">
                      {tsResult.iso}
                    </span>
                  </div>
                  <button
                    onClick={() => handleCopy(tsResult.iso, tr('ISO time', 'ISO 时间', 'ISO 時刻'))}
                    className="p-1 text-slate-400 hover:text-[var(--primary)]"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 text-[11px] text-[var(--primary)] font-medium">
                  {tr('Relative:', '相对时间:', '相対時刻:')} {tsResult.relative}
                </div>
              </div>
            ) : (
              <div className="text-xs text-slate-400 py-6 text-center">{tr('Enter a valid timestamp', '请输入有效的时间戳', '有効なタイムスタンプを入力してください')}</div>
            )}
          </div>

          {/* Section 2: Date to Timestamp */}
          <div className="flex flex-col bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden p-4 space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-xs text-slate-800 dark:text-slate-100">
                {tr('2. Date & Time ➔ Unix Timestamp', '2. 日期时间 ➔ Unix 时间戳', '2. 日時 ➔ Unix タイムスタンプ')}
              </span>
              <button
                onClick={() => setDateInput(dayjs().format('YYYY-MM-DD HH:mm:ss'))}
                className="text-xs text-[var(--primary)] hover:underline"
              >
                {tr('Set to now', '设为现在', '現在に設定')}
              </button>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={dateInput}
                onChange={(e) => setDateInput(e.target.value)}
                placeholder={tr('e.g. 2026-09-18 12:00:00', '例如: 2026-09-18 12:00:00', '例: 2026-09-18 12:00:00')}
                className="flex-1 px-3 py-2 text-sm font-mono rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-1 focus:ring-[var(--primary)] text-slate-900 dark:text-white"
              />
            </div>

            {dateResult ? (
              <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
                  <div>
                    <span className="text-slate-400 block text-[11px]">{tr('Seconds (10 digits)', '秒级时间戳 (10 位数字)', '秒 (10桁)')}</span>
                    <span className="font-mono text-base font-bold text-[var(--primary)]">
                      {dateResult.s}
                    </span>
                  </div>
                  <button
                    onClick={() => handleCopy(dateResult.s, tr('Unix seconds', '秒级时间戳', '秒タイムスタンプ'))}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{tr('Copy s', '复制秒', '秒をコピー')}</span>
                  </button>
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
                  <div>
                    <span className="text-slate-400 block text-[11px]">{tr('Milliseconds (13 digits)', '毫秒级时间戳 (13 位数字)', 'ミリ秒 (13桁)')}</span>
                    <span className="font-mono text-base font-bold text-slate-800 dark:text-slate-200">
                      {dateResult.ms}
                    </span>
                  </div>
                  <button
                    onClick={() => handleCopy(dateResult.ms, tr('Unix milliseconds', '毫秒级时间戳', 'ミリ秒タイムスタンプ'))}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{tr('Copy ms', '复制毫秒', 'ミリ秒をコピー')}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-xs text-rose-500 py-6 text-center">{tr('Invalid date format', '输入的日期格式无效', '無効な日付形式です')}</div>
            )}
          </div>
        </div>
      </div>
    </ToolLayout>
  );
};
