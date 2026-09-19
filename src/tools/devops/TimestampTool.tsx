import React, { useState, useEffect } from 'react';
import { ToolLayout } from '../../components/common/ToolLayout';
import { TOOLS_LIST } from '../registry';
import { useApp } from '../../context/AppContext';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import 'dayjs/locale/zh-cn';
import { Copy, Pause, Play, RefreshCw, Clock, ArrowRightLeft } from 'lucide-react';

dayjs.extend(relativeTime);
dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.locale('zh-cn');

const toolMeta = TOOLS_LIST.find((t) => t.id === 'timestamp-converter')!;

export const TimestampTool: React.FC = () => {
  const { showToast } = useApp();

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
    const num = Number(val.trim());
    if (isNaN(num) || num <= 0) {
      setTsResult(null);
      return;
    }
    const ms = unit === 's' ? num * 1000 : num;
    const d = dayjs(ms);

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
  }, [tsInput, tsUnit]);

  useEffect(() => {
    handleConvertDate(dateInput);
  }, [dateInput]);

  const handleCopy = (text: string | number, label: string) => {
    navigator.clipboard.writeText(String(text));
    showToast(`已复制 ${label}`);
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
          <span>当前秒级: {Math.floor(currentTs / 1000)}</span>
          <span>毫秒级: {currentTs}</span>
          <span>本地时区: {Intl.DateTimeFormat().resolvedOptions().timeZone}</span>
        </div>
      }
    >
      <div className="flex flex-col h-full gap-4">
        {/* Live Clock Banner */}
        <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-slate-400">当前实时 Unix 时间戳 (Local System Clock)</div>
              <div className="flex items-baseline gap-3 mt-0.5">
                <span className="font-mono text-xl font-bold text-slate-900 dark:text-white tracking-wider">
                  {Math.floor(currentTs / 1000)}
                  <span className="text-xs font-normal text-slate-400 ml-1">秒 (s)</span>
                </span>
                <span className="font-mono text-sm text-slate-500 dark:text-slate-400">
                  {currentTs}
                  <span className="text-[10px] font-normal text-slate-400 ml-1">毫秒 (ms)</span>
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
                  <span>暂停</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span>开始</span>
                </>
              )}
            </button>
            <button
              onClick={() => handleCopy(Math.floor(currentTs / 1000), '秒级时间戳')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-white shadow-xs whitespace-nowrap shrink-0"
              style={{ backgroundColor: 'var(--primary)' }}
            >
              <Copy className="w-3.5 h-3.5 shrink-0" />
              <span>复制当前秒</span>
            </button>
          </div>
        </div>

        {/* Two conversion columns */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1">
          {/* Section 1: Timestamp to Date */}
          <div className="flex flex-col bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden p-4 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="font-semibold text-xs text-slate-800 dark:text-slate-100">
                1. Unix 时间戳 ➔ 北京时间 / 国际标准时间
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
                  秒 (10位)
                </button>
                <button
                  onClick={() => setTsUnit('ms')}
                  className={`px-2 py-0.5 rounded transition-colors ${
                    tsUnit === 'ms'
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white font-medium shadow-xs'
                      : 'text-slate-500'
                  }`}
                >
                  毫秒 (13位)
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={tsInput}
                onChange={(e) => setTsInput(e.target.value)}
                placeholder="输入时间戳..."
                className="flex-1 px-3 py-2 text-sm font-mono rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-900 dark:text-white"
              />
              <button
                onClick={() => setTsInput(Math.floor(Date.now() / (tsUnit === 's' ? 1000 : 1)).toString())}
                className="px-3 py-2 rounded-lg text-xs bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors shrink-0"
              >
                当前时刻
              </button>
            </div>

            {tsResult ? (
              <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40">
                  <div>
                    <span className="text-slate-400 block text-[11px]">本地时间 (Local)</span>
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-100">
                      {tsResult.local}
                    </span>
                  </div>
                  <button
                    onClick={() => handleCopy(tsResult.local, '本地时间')}
                    className="p-1 text-slate-400 hover:text-emerald-500"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40">
                  <div>
                    <span className="text-slate-400 block text-[11px]">世界标准时间 (UTC)</span>
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-100">
                      {tsResult.utc}
                    </span>
                  </div>
                  <button
                    onClick={() => handleCopy(tsResult.utc, 'UTC 时间')}
                    className="p-1 text-slate-400 hover:text-emerald-500"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40">
                  <div>
                    <span className="text-slate-400 block text-[11px]">ISO 8601 格式</span>
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-100">
                      {tsResult.iso}
                    </span>
                  </div>
                  <button
                    onClick={() => handleCopy(tsResult.iso, 'ISO 时间')}
                    className="p-1 text-slate-400 hover:text-emerald-500"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                  相对时间: {tsResult.relative}
                </div>
              </div>
            ) : (
              <div className="text-xs text-slate-400 py-6 text-center">请输入有效的时间戳</div>
            )}
          </div>

          {/* Section 2: Date to Timestamp */}
          <div className="flex flex-col bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden p-4 space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-xs text-slate-800 dark:text-slate-100">
                2. 日期时间 ➔ Unix 时间戳
              </span>
              <button
                onClick={() => setDateInput(dayjs().format('YYYY-MM-DD HH:mm:ss'))}
                className="text-xs text-emerald-600 dark:text-emerald-400 hover:underline"
              >
                设为现在
              </button>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={dateInput}
                onChange={(e) => setDateInput(e.target.value)}
                placeholder="例如: 2026-09-18 12:00:00"
                className="flex-1 px-3 py-2 text-sm font-mono rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-900 dark:text-white"
              />
            </div>

            {dateResult ? (
              <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
                  <div>
                    <span className="text-slate-400 block text-[11px]">秒级时间戳 (10 位数字)</span>
                    <span className="font-mono text-base font-bold text-emerald-600 dark:text-emerald-400">
                      {dateResult.s}
                    </span>
                  </div>
                  <button
                    onClick={() => handleCopy(dateResult.s, '秒级时间戳')}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>复制秒</span>
                  </button>
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
                  <div>
                    <span className="text-slate-400 block text-[11px]">毫秒级时间戳 (13 位数字)</span>
                    <span className="font-mono text-base font-bold text-slate-800 dark:text-slate-200">
                      {dateResult.ms}
                    </span>
                  </div>
                  <button
                    onClick={() => handleCopy(dateResult.ms, '毫秒级时间戳')}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>复制毫秒</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-xs text-rose-500 py-6 text-center">输入的日期格式无效</div>
            )}
          </div>
        </div>
      </div>
    </ToolLayout>
  );
};
