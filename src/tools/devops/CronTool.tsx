import React, { useState, useMemo, useEffect } from 'react';
import { ToolLayout } from '../../components/common/ToolLayout';
import { TOOLS_LIST } from '../registry';
import { useApp } from '../../context/AppContext';
import { copyTextToClipboard } from '../../utils/clipboard';
import {
  Copy,
  Clock,
  Calendar,
  Check,
  Play,
  Sparkles,
  Info,
  BookOpen,
  HelpCircle,
  Zap,
  Sliders,
  RotateCcw,
  CheckSquare,
  Square,
} from 'lucide-react';
import {
  parseCronExpression,
  explainCron,
  calculateNextExecutions,
  ParsedCron,
} from './cron/cronParser';

const toolMeta = TOOLS_LIST.find((t) => t.id === 'cron-parser')!;

type StandardMode = 'linux5' | 'spring6' | 'quartz7';
type ActiveField = 'second' | 'minute' | 'hour' | 'dom' | 'month' | 'dow' | 'year';

export const CronTool: React.FC = () => {
  const { showToast, tr, locale } = useApp();
  const [cronInput, setCronInput] = useState('0 30 9 * * 1-5');
  const [standardMode, setStandardMode] = useState<StandardMode>('spring6');
  const [activeTab, setActiveTab] = useState<ActiveField>('minute');
  const [copied, setCopied] = useState(false);
  const [showRulesGuide, setShowRulesGuide] = useState(true);

  const presetsCategories = useMemo(() => [
    {
      category: tr('Common & High-Frequency', '常用与高频', 'よく使う・高頻度'),
      items: [
        { label: tr('Every minute', '每分钟执行', '毎分実行'), expr: '* * * * *', desc: tr('Runs at second 0 of every minute', '每分钟第 0 秒执行一次', '毎分 0 秒に 1 回実行') },
        { label: tr('Every 5 minutes', '每 5 分钟', '5 分ごと'), expr: '*/5 * * * *', desc: tr('e.g. 00:05, 00:10, etc.', '如 00:05, 00:10 等', '例: 00:05, 00:10 など') },
        { label: tr('Every 15 minutes', '每 15 分钟', '15 分ごと'), expr: '*/15 * * * *', desc: tr('Runs every quarter hour', '每刻钟执行一次', '15 分ごとに 1 回実行') },
        { label: tr('Every 30 minutes', '每 30 分钟', '30 分ごと'), expr: '*/30 * * * *', desc: tr('Runs every half hour', '每半小时整点执行', '30 分ごとに実行') },
        { label: tr('Top of every hour', '每小时整点', '毎時 0 分'), expr: '0 * * * *', desc: tr('Triggers at minute 0 of every hour', '每小时的第 0 分钟触发', '毎時 0 分に実行') },
        { label: tr('Every 2 hours', '每 2 小时整点', '2 時間ごと'), expr: '0 */2 * * *', desc: tr('Runs on even hours', '偶数小时整点执行', '偶数時の正時に実行') },
      ],
    },
    {
      category: tr('Daily Ops & Backups', '日常运维与备份', '日常運用・バックアップ'),
      items: [
        { label: tr('Daily midnight 00:00', '每天午夜 00:00', '毎日深夜 00:00'), expr: '0 0 * * *', desc: tr('Daily rollover, archiving & backup', '每日凌晨跨天结算、归档与备份', '日次集計・アーカイブ・バックアップ') },
        { label: tr('Daily at 02:30', '每天凌晨 02:30', '毎日深夜 02:30'), expr: '30 2 * * *', desc: tr('Off-peak full database backup', '业务低峰期数据库离线全量备份', 'オフピーク時の DB フルバックアップ') },
        { label: tr('Weekdays at 09:00', '工作日早晨 09:00', '平日朝 09:00'), expr: '0 9 * * 1-5', desc: tr('Monday–Friday morning digest', '周一到周五上班早间播报', '月曜〜金曜の朝次レポート') },
        { label: tr('Weekdays at 18:00', '工作日下午 18:00', '平日夕 18:00'), expr: '0 18 * * 1-5', desc: tr('End-of-day reminder & timesheet close', '工作日下班工时提醒与打卡结算', '終業リマインダーと勤怠締め') },
        { label: tr('Sundays at 23:30', '每周日晚 23:30', '毎週日曜 23:30'), expr: '30 23 * * 0', desc: tr('Weekly maintenance & summary', '周末系统维护与周报汇总', '週末メンテナンスと週次集計') },
        { label: tr('1st of month 01:00', '每月 1 号凌晨 01:00', '毎月 1 日 01:00'), expr: '0 1 1 * *', desc: tr('Monthly billing generation', '每月第一天初次账单生成', '月初の請求書生成') },
      ],
    },
    {
      category: tr('Spring / Quartz (6-field w/ seconds)', 'Spring / Quartz (6位含秒)', 'Spring / Quartz (6フィールド・秒あり)'),
      items: [
        { label: tr('Every 10 seconds', '每 10 秒执行一次', '10 秒ごと'), expr: '*/10 * * * * *', desc: tr('High-frequency heartbeat or queue poll', '高频任务心跳或队列消费', '高頻度ハートビートやキュー処理') },
        { label: tr('Every half minute', '每半分钟整点', '毎分 0・30 秒'), expr: '0,30 * * * * *', desc: tr('Runs at seconds 0 and 30', '在每分钟的 0 秒和 30 秒执行', '毎分の 0 秒と 30 秒に実行') },
        { label: tr('Weekdays 08:30:00', '工作日早 08:30:00', '平日 08:30:00'), expr: '0 30 8 * * 1-5', desc: tr('Second-precision job schedule', '精确到秒的任务调度', '秒単位のジョブスケジュール') },
        { label: tr('Last day of month 23:59:59', '每月最后一天 23:59:59', '毎月末日 23:59:59'), expr: '59 59 23 L * ?', desc: tr('Month-end final close', '月末结账终极封账', '月末最終締め処理') },
      ],
    },
    {
      category: tr('Quartz 7-field (with year)', 'Quartz 7 位调度 (含年份)', 'Quartz 7 フィールド (年あり)'),
      items: [
        { label: tr('2025–2030 weekdays 09:00', '2025-2030 年工作日早 9 点', '2025–2030年 平日 9:00'), expr: '0 0 9 ? * 1-5 2025-2030', desc: tr('Mon–Fri within selected years', '指定年份范围内的周一至周五执行', '指定年範囲の月曜〜金曜に実行') },
        { label: tr('2026 New Year Eve', '2026 年跨年夜', '2026年大晦日'), expr: '59 59 23 31 12 ? 2026', desc: tr('Runs at the end of 2026', '在 2026 年末执行', '2026年末に実行') },
        { label: tr('Every 2 years from 2025', '从 2025 年起每 2 年一次', '2025年から2年ごと'), expr: '0 0 0 1 1 ? 2025/2', desc: tr('Odd-year New Year maintenance', '双数年份元旦系统维护', '2年おきの元日メンテナンス') },
        { label: tr('15th monthly (2025–2028)', '2025-2028 年每月 15 号', '2025–2028年 毎月15日'), expr: '0 0 12 15 * ? 2025-2028', desc: tr('Fixed recurring contract schedule', '周期合同每月固定时刻', '定期契約の毎月固定時刻') },
      ],
    },
  ], [tr]);

  // Parse input
  const parsed = useMemo(() => parseCronExpression(cronInput, locale), [cronInput, locale]);

  // Sync standardMode when input parts change
  useEffect(() => {
    const parts = cronInput.trim().split(/\s+/);
    if (parts.length === 5 && standardMode !== 'linux5') {
      setStandardMode('linux5');
    } else if (parts.length === 6 && standardMode !== 'spring6') {
      setStandardMode('spring6');
    } else if (parts.length === 7 && standardMode !== 'quartz7') {
      setStandardMode('quartz7');
    }
  }, [cronInput]);

  // Natural explanation
  const humanExplanation = useMemo(() => explainCron(parsed, locale), [parsed, locale]);

  // Calculate upcoming real execution dates
  const nextExecutions = useMemo(() => {
    return calculateNextExecutions(cronInput, 8, locale);
  }, [cronInput, locale]);

  const handleCopy = async (text: string) => {
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopied(true);
      showToast(tr('Cron expression copied', '已复制 Cron 表达式', 'Cron 式をコピーしました'));
      setTimeout(() => setCopied(false), 2000);
    } else {
      showToast(tr('Copy failed, please copy manually', '复制失败，请手动复制', 'コピーに失敗しました。手動でコピーしてください'), 'error');
    }
  };

  // Switch standard mode
  const handleStandardChange = (mode: StandardMode) => {
    setStandardMode(mode);
    const parts = cronInput.trim().split(/\s+/);

    if (mode === 'linux5') {
      if (parts.length === 6) {
        setCronInput(parts.slice(1).join(' '));
      } else if (parts.length === 7) {
        setCronInput(parts.slice(1, 6).join(' '));
      }
      if (activeTab === 'second' || activeTab === 'year') {
        setActiveTab('minute');
      }
    } else if (mode === 'spring6') {
      if (parts.length === 5) {
        setCronInput(`0 ${cronInput.trim()}`);
      } else if (parts.length === 7) {
        setCronInput(parts.slice(0, 6).join(' '));
      }
      if (activeTab === 'year') {
        setActiveTab('minute');
      }
    } else if (mode === 'quartz7') {
      if (parts.length === 5) {
        setCronInput(`0 ${cronInput.trim()} *`);
      } else if (parts.length === 6) {
        setCronInput(`${cronInput.trim()} *`);
      }
    }
  };

  // Helper to update specific field in cron
  const updateField = (field: ActiveField, val: string) => {
    const parts = cronInput.trim().split(/\s+/);

    if (standardMode === 'quartz7') {
      // 7 parts: sec min hr dom mon dow year
      let p = [...parts];
      while (p.length < 7) p.push('*');
      if (p.length > 7) p = p.slice(0, 7);

      if (field === 'second') p[0] = val;
      if (field === 'minute') p[1] = val;
      if (field === 'hour') p[2] = val;
      if (field === 'dom') p[3] = val;
      if (field === 'month') p[4] = val;
      if (field === 'dow') p[5] = val;
      if (field === 'year') p[6] = val;
      setCronInput(p.join(' '));
    } else if (standardMode === 'spring6') {
      // 6 parts: sec min hr dom mon dow
      let p = [...parts];
      if (p.length < 6) p = ['0', ...p];
      if (p.length > 6) p = p.slice(0, 6);

      if (field === 'second') p[0] = val;
      if (field === 'minute') p[1] = val;
      if (field === 'hour') p[2] = val;
      if (field === 'dom') p[3] = val;
      if (field === 'month') p[4] = val;
      if (field === 'dow') p[5] = val;
      setCronInput(p.join(' '));
    } else {
      // 5 parts: min hr dom mon dow
      let p = [...parts];
      if (p.length > 5) p = p.slice(p.length === 7 ? 1 : 1, 6);
      while (p.length < 5) p.push('*');

      if (field === 'minute') p[0] = val;
      if (field === 'hour') p[1] = val;
      if (field === 'dom') p[2] = val;
      if (field === 'month') p[3] = val;
      if (field === 'dow') p[4] = val;
      setCronInput(p.join(' '));
    }
  };

  const getFieldValue = (field: ActiveField): string => {
    if (field === 'second') return parsed.seconds || '0';
    if (field === 'minute') return parsed.minutes;
    if (field === 'hour') return parsed.hours;
    if (field === 'dom') return parsed.dayOfMonth;
    if (field === 'month') return parsed.month;
    if (field === 'dow') return parsed.dayOfWeek;
    if (field === 'year') return parsed.year || '*';
    return '*';
  };

  // Build field UI controls
  const renderFieldEditor = () => {
    const currentVal = getFieldValue(activeTab);

    // Range definitions
    let min = 0;
    let max = 59;
    let unit = tr('minute', '分钟', '分');
    let allowQuestion = false;

    if (activeTab === 'second') {
      min = 0;
      max = 59;
      unit = tr('second', '秒', '秒');
    } else if (activeTab === 'minute') {
      min = 0;
      max = 59;
      unit = tr('minute', '分钟', '分');
    } else if (activeTab === 'hour') {
      min = 0;
      max = 23;
      unit = tr('hour', '点 (小时)', '時');
    } else if (activeTab === 'dom') {
      min = 1;
      max = 31;
      unit = tr('day', '日 (号)', '日');
      allowQuestion = true;
    } else if (activeTab === 'month') {
      min = 1;
      max = 12;
      unit = tr('month', '月', '月');
    } else if (activeTab === 'dow') {
      min = 1;
      max = 7;
      unit = tr('weekday', '星期', '曜日');
      allowQuestion = true;
    } else if (activeTab === 'year') {
      min = 2024;
      max = 2035;
      unit = tr('year', '年', '年');
      allowQuestion = true;
    }

    // Determine current mode
    const isEvery = currentVal === '*';
    const isQuestion = currentVal === '?';
    const isStep = currentVal.includes('/');
    const isRange = currentVal.includes('-') && !currentVal.includes(',');
    const isSpecific = !isEvery && !isQuestion && !isStep && !isRange;

    // Specific selected numbers
    const selectedNums = isSpecific
      ? currentVal.split(',').map((v) => parseInt(v, 10)).filter((n) => !isNaN(n))
      : [];

    const toggleNum = (num: number) => {
      let next: number[];
      if (selectedNums.includes(num)) {
        next = selectedNums.filter((n) => n !== num);
      } else {
        next = [...selectedNums, num].sort((a, b) => a - b);
      }
      if (next.length === 0) {
        updateField(activeTab, '*');
      } else {
        updateField(activeTab, next.join(','));
      }
    };

    const selectAll = () => {
      const all: number[] = [];
      for (let i = min; i <= max; i++) all.push(i);
      updateField(activeTab, all.join(','));
    };

    const clearAll = () => {
      updateField(activeTab, '*');
    };

    return (
      <div className="space-y-4">
        {/* Quick Mode Radio Chips */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          <button
            onClick={() => updateField(activeTab, '*')}
            className={`p-2.5 rounded-xl border text-left flex items-start gap-2 transition-[transform,background-color,border-color,color,box-shadow,opacity] ${
              isEvery
                ? 'bg-[rgba(var(--primary-rgb),0.1)] border-[var(--primary)] text-slate-900 dark:text-slate-100 font-medium'
                : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
          >
            <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${isEvery ? 'border-[var(--primary)] bg-[var(--primary)]' : 'border-slate-400'}`}>
              {isEvery && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
            </div>
            <div>
              <div className="font-semibold">{tr(`Every ${unit} (*)`, `每个${unit} (*)`, `毎${unit} (*)`)}</div>
              <div className="text-[11px] opacity-75">{tr('Matches any value', '通配任意时刻', 'すべての値に一致')}</div>
            </div>
          </button>

          {allowQuestion && (
            <button
              onClick={() => updateField(activeTab, '?')}
              className={`p-2.5 rounded-xl border text-left flex items-start gap-2 transition-[transform,background-color,border-color,color,box-shadow,opacity] ${
                isQuestion
                  ? 'bg-[rgba(var(--primary-rgb),0.1)] border-[var(--primary)] text-slate-900 dark:text-slate-100 font-medium'
                  : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${isQuestion ? 'border-[var(--primary)] bg-[var(--primary)]' : 'border-slate-400'}`}>
                {isQuestion && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
              </div>
              <div>
                <div className="font-semibold">{tr('Unspecified (?)', '不指定 (?)', '指定なし (?)')}</div>
                <div className="text-[11px] opacity-75">{activeTab === 'year' ? tr('No specific year constraint', '不限定具体年份', '特定の年を限定しない') : tr('Used for day/weekday conflict', '日与周互斥时使用', '日と曜日の排他指定用')}</div>
              </div>
            </button>
          )}

          <button
            onClick={() => {
              if (activeTab === 'minute' || activeTab === 'second') updateField(activeTab, '*/5');
              else if (activeTab === 'hour') updateField(activeTab, '*/2');
              else if (activeTab === 'year') updateField(activeTab, '2025/1');
              else updateField(activeTab, '*/3');
            }}
            className={`p-2.5 rounded-xl border text-left flex items-start gap-2 transition-[transform,background-color,border-color,color,box-shadow,opacity] ${
              isStep
                ? 'bg-[rgba(var(--primary-rgb),0.1)] border-[var(--primary)] text-slate-900 dark:text-slate-100 font-medium'
                : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
          >
            <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${isStep ? 'border-[var(--primary)] bg-[var(--primary)]' : 'border-slate-400'}`}>
              {isStep && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
            </div>
            <div>
              <div className="font-semibold">{tr('Step (/)', '间隔步长 (/)', '間隔ステップ (/)')}</div>
              <div className="text-[11px] opacity-75">{tr('Runs at fixed intervals', '每隔固定步长执行', '一定間隔で実行')}</div>
            </div>
          </button>

          <button
            onClick={() => {
              if (activeTab === 'dow') updateField(activeTab, '1-5');
              else if (activeTab === 'hour') updateField(activeTab, '9-18');
              else if (activeTab === 'year') updateField(activeTab, '2024-2030');
              else updateField(activeTab, `${min}-${Math.min(min + 5, max)}`);
            }}
            className={`p-2.5 rounded-xl border text-left flex items-start gap-2 transition-[transform,background-color,border-color,color,box-shadow,opacity] ${
              isRange
                ? 'bg-[rgba(var(--primary-rgb),0.1)] border-[var(--primary)] text-slate-900 dark:text-slate-100 font-medium'
                : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
          >
            <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${isRange ? 'border-[var(--primary)] bg-[var(--primary)]' : 'border-slate-400'}`}>
              {isRange && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
            </div>
            <div>
              <div className="font-semibold">{tr('Range (-)', '连续区间 (-)', '連続範囲 (-)')}</div>
              <div className="text-[11px] opacity-75">{tr('e.g. from A to B', '如从 A 到 B 年/时', '例: A から B まで')}</div>
            </div>
          </button>
        </div>

        {/* Step Configuration Detail */}
        {isStep && (
          <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-700 text-xs flex items-center gap-3 flex-wrap">
            <span>{tr('Start at', '从第', '開始')}</span>
            <input
              type="number"
              min={min}
              max={max}
              value={currentVal.split('/')[0] === '*' ? min : currentVal.split('/')[0]}
              onChange={(e) => {
                const s = e.target.value;
                const step = currentVal.split('/')[1] || (activeTab === 'year' ? '1' : '5');
                updateField(activeTab, `${s}/${step}`);
              }}
              className="w-20 px-2 py-1 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono text-center"
            />
            <span>{tr(`${unit}, every`, `${unit}开始，每隔`, `${unit}から`)}</span>
            <input
              type="number"
              min={1}
              max={activeTab === 'year' ? 50 : max}
              value={currentVal.split('/')[1] || (activeTab === 'year' ? '1' : '5')}
              onChange={(e) => {
                const step = e.target.value;
                const start = currentVal.split('/')[0] || (activeTab === 'year' ? String(min) : '*');
                updateField(activeTab, `${start}/${step}`);
              }}
              className="w-16 px-2 py-1 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono text-center"
            />
            <span>{tr(`${unit}(s)`, `个${unit}执行一次`, `${unit}ごとに実行`)}</span>
          </div>
        )}

        {/* Range Configuration Detail */}
        {isRange && (
          <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-700 text-xs flex items-center gap-3 flex-wrap">
            <span>{tr('From', '周期从', '範囲')}</span>
            <input
              type="number"
              min={min}
              max={max}
              value={currentVal.split('-')[0] || min}
              onChange={(e) => {
                const s = e.target.value;
                const end = currentVal.split('-')[1] || max;
                updateField(activeTab, `${s}-${end}`);
              }}
              className="w-20 px-2 py-1 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono text-center"
            />
            <span>{tr('to', '至', '〜')}</span>
            <input
              type="number"
              min={min}
              max={max}
              value={currentVal.split('-')[1] || max}
              onChange={(e) => {
                const start = currentVal.split('-')[0] || min;
                const end = e.target.value;
                updateField(activeTab, `${start}-${end}`);
              }}
              className="w-20 px-2 py-1 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono text-center"
            />
            <span>{tr(`(${unit})`, `${unit}之间连续执行`, `${unit}で連続実行`)}</span>
          </div>
        )}

        {/* Specific Multi-select Matrix */}
        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                {tr(`Specific ${unit} (multi-select):`, `指定具体${unit} (多选快捷点选)：`, `${unit}を個別指定（複数選択）：`)}
              </span>
              <span className="text-slate-400">
                {selectedNums.length > 0 ? tr(`${selectedNums.length} selected`, `已选中 ${selectedNums.length} 项`, `${selectedNums.length} 件選択中`) : tr('Not set', '未单独指定', '個別指定なし')}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              {activeTab === 'dow' && (
                <button
                  onClick={() => updateField('dow', '1-5')}
                  className="px-2 py-0.5 text-[11px] rounded bg-[rgba(var(--primary-rgb),0.1)] text-[var(--primary)] border border-[rgba(var(--primary-rgb),0.25)]"
                >
                  {tr('Weekdays (Mon–Fri)', '工作日 (周一至周五)', '平日 (月〜金)')}
                </button>
              )}
              {activeTab === 'hour' && (
                <button
                  onClick={() => updateField('hour', '9-18')}
                  className="px-2 py-0.5 text-[11px] rounded bg-[rgba(var(--primary-rgb),0.1)] text-[var(--primary)] border border-[rgba(var(--primary-rgb),0.25)]"
                >
                  {tr('Business hours (9–18)', '工作时间 (9-18点)', '営業時間 (9–18時)')}
                </button>
              )}
              {activeTab === 'year' && (
                <button
                  onClick={() => updateField('year', '2025,2026,2027')}
                  className="px-2 py-0.5 text-[11px] rounded bg-[rgba(var(--primary-rgb),0.1)] text-[var(--primary)] border border-[rgba(var(--primary-rgb),0.25)]"
                >
                  {tr('Next 3 years (2025–2027)', '近三年 (2025-2027)', '今後3年 (2025–2027)')}
                </button>
              )}
              <button
                onClick={selectAll}
                className="px-2 py-0.5 text-[11px] rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200"
              >
                {tr('Select all', '全选', 'すべて選択')}
              </button>
              <button
                onClick={clearAll}
                className="px-2 py-0.5 text-[11px] rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200"
              >
                {tr('Reset', '重置', 'リセット')}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-8 md:grid-cols-12 gap-1.5 max-h-48 overflow-y-auto p-2 bg-slate-50 dark:bg-slate-800/30 rounded-xl border border-slate-200/80 dark:border-slate-800">
            {Array.from({ length: max - min + 1 }, (_, i) => min + i).map((num) => {
              const active = selectedNums.includes(num);
              let label = String(num);
              if (activeTab === 'second' || activeTab === 'minute' || activeTab === 'hour') {
                label = String(num).padStart(2, '0');
              } else if (activeTab === 'dow') {
                const weekArr = locale === 'zh'
                  ? ['', '周一', '周二', '周三', '周四', '周五', '周六', '周日']
                  : locale === 'ja'
                  ? ['', '月', '火', '水', '木', '金', '土', '日']
                  : ['', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
                label = weekArr[num] || String(num);
              } else if (activeTab === 'month') {
                label = locale === 'en' ? String(num) : `${num}月`;
              } else if (activeTab === 'year') {
                label = locale === 'en' ? String(num) : `${num}年`;
              }
              return (
                <button
                  key={num}
                  onClick={() => toggleNum(num)}
                  className={`py-1.5 px-1 rounded-md text-xs font-mono font-medium transition-[transform,background-color,border-color,color,box-shadow,opacity] ${
                    active
                      ? 'bg-[var(--primary)] text-white shadow-xs scale-102 font-bold'
                      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700/60 hover:border-[var(--primary)]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  const fieldBadges: { id: ActiveField; name: string; val: string; color: string }[] = [
    ...(standardMode === 'spring6' || standardMode === 'quartz7'
      ? [{ id: 'second' as ActiveField, name: tr('Sec (Seconds)', '秒 (Seconds)', '秒 (Seconds)'), val: parsed.seconds || '0', color: 'cyan' }]
      : []),
    { id: 'minute', name: tr('Min (Minutes)', '分 (Minutes)', '分 (Minutes)'), val: parsed.minutes, color: 'emerald' },
    { id: 'hour', name: tr('Hour (Hours)', '时 (Hours)', '時 (Hours)'), val: parsed.hours, color: 'amber' },
    { id: 'dom', name: tr('Day (Day of Month)', '日 (Day of Month)', '日 (Day of Month)'), val: parsed.dayOfMonth, color: 'indigo' },
    { id: 'month', name: tr('Month (Month)', '月 (Month)', '月 (Month)'), val: parsed.month, color: 'purple' },
    { id: 'dow', name: tr('Week (Day of Week)', '周 (Day of Week)', '曜 (Day of Week)'), val: parsed.dayOfWeek, color: 'pink' },
    ...(standardMode === 'quartz7'
      ? [{ id: 'year' as ActiveField, name: tr('Year (Year)', '年 (Year)', '年 (Year)'), val: parsed.year || '*', color: 'sky' }]
      : []),
  ];

  return (
    <ToolLayout
      tool={toolMeta}
      onClear={() => setCronInput(standardMode === 'linux5' ? '* * * * *' : standardMode === 'spring6' ? '0 * * * * *' : '0 * * * * * *')}
      onLoadSample={() => setCronInput(toolMeta.sampleInput || '0 30 9 * * 1-5')}
      statusBar={
        <div className="flex items-center gap-4 flex-wrap text-xs">
          <span className={`font-semibold ${parsed.isValid ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'}`}>
            {parsed.isValid ? tr('✓ Syntax valid', '✓ 表达式语法校验通过', '✓ 構文チェックOK') : tr('⚠ Invalid syntax', '⚠ 表达式语法格式有误', '⚠ 構文エラーがあります')}
          </span>
          <span>
            {tr('Format: ', '调度标准: ', '形式: ')}
            {standardMode === 'linux5'
              ? tr('Linux Crontab 5-field (min hr dom mon dow)', 'Linux Crontab 5 位 (分 时 日 月 周)', 'Linux Crontab 5 項目 (分 時 日 月 曜)')
              : standardMode === 'spring6'
              ? tr('Spring / Quartz 6-field (sec min hr dom mon dow)', 'Spring / Quartz 6 位 (秒 分 时 日 月 周)', 'Spring / Quartz 6 項目 (秒 分 時 日 月 曜)')
              : tr('Quartz 7-field (sec min hr dom mon dow year)', 'Quartz 7 位 (秒 分 时 日 月 周 年)', 'Quartz 7 項目 (秒 分 時 日 月 曜 年)')}
          </span>
          <span>{tr('Next 8 run times ready', '推演结果: 未来 8 次运行时间已就绪', '次回 8 件の実行予定を計算済み')}</span>
        </div>
      }
    >
      <div className="flex flex-col gap-4">
        {/* Harmonious Cron Expression Overview Card */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800/90 shadow-2xs p-4 sm:p-5 space-y-4">
          {/* Top Bar: Title & Standard Selector */}
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[rgba(var(--primary-rgb),0.1)] border border-[rgba(var(--primary-rgb),0.25)] flex items-center justify-center text-[var(--primary)] shrink-0">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-slate-900 dark:text-white">
                    {tr('Cron Expression Parser & Builder', 'Cron 表达式解析与配置', 'Cron 式パーサー & ビルダー')}
                  </span>
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                      parsed.isValid
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800'
                        : 'bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-800'
                    }`}
                  >
                    {parsed.isValid ? tr('Valid', '格式正确', '正常') : tr('Invalid', '格式有误', 'エラー')}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:block">
                  {tr('Click any field below to edit visually', '点击各字段可在下方图形化生成面板中快捷调整', '各項目をクリックすると下のパネルで視覚的に編集できます')}
                </p>
              </div>
            </div>

            {/* Standard Mode Selector */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">{tr('Dialect:', '调度标准:', '形式:')}</span>
              <div className="inline-flex rounded-xl p-1 bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/60 text-xs">
                <button
                  onClick={() => handleStandardChange('linux5')}
                  className={`px-2.5 py-1 rounded-lg font-medium transition-[transform,background-color,border-color,color,box-shadow,opacity] cursor-pointer ${
                    standardMode === 'linux5'
                      ? 'bg-white dark:bg-slate-700 text-[var(--primary)] shadow-2xs font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {tr('Linux 5-field', 'Linux 5位', 'Linux 5項目')}
                </button>
                <button
                  onClick={() => handleStandardChange('spring6')}
                  className={`px-2.5 py-1 rounded-lg font-medium transition-[transform,background-color,border-color,color,box-shadow,opacity] cursor-pointer ${
                    standardMode === 'spring6'
                      ? 'bg-white dark:bg-slate-700 text-[var(--primary)] shadow-2xs font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {tr('Spring 6-field', 'Spring 6位 (含秒)', 'Spring 6項目 (秒)')}
                </button>
                <button
                  onClick={() => handleStandardChange('quartz7')}
                  className={`px-2.5 py-1 rounded-lg font-medium transition-[transform,background-color,border-color,color,box-shadow,opacity] cursor-pointer ${
                    standardMode === 'quartz7'
                      ? 'bg-white dark:bg-slate-700 text-[var(--primary)] shadow-2xs font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {tr('Quartz 7-field', 'Quartz 7位 (含年)', 'Quartz 7項目 (年)')}
                </button>
              </div>
            </div>
          </div>

          {/* Interactive Field Segments Display */}
          <div className="p-3 sm:p-4 rounded-xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/60 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap">
              {fieldBadges.map((f) => {
                const active = activeTab === f.id;
                return (
                  <button
                    key={f.id}
                    onClick={() => setActiveTab(f.id)}
                    className={`group flex flex-col items-center justify-center min-w-[54px] sm:min-w-[62px] px-3 py-2 rounded-xl transition-[transform,background-color,border-color,color,box-shadow,opacity] cursor-pointer border ${
                      active
                        ? 'bg-[var(--primary)] text-white border-[var(--primary)] shadow-sm ring-2 ring-[rgba(var(--primary-rgb),0.2)]'
                        : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 border-slate-200/90 dark:border-slate-700/80 hover:border-[rgba(var(--primary-rgb),0.5)] hover:bg-slate-50/80'
                    }`}
                  >
                    <span
                      className={`text-lg sm:text-xl font-mono font-bold tracking-wide ${
                        active ? 'text-white' : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {f.val}
                    </span>
                    <span
                      className={`text-[11px] font-medium tracking-tight mt-0.5 ${
                        active ? 'text-white/85 font-semibold' : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-600'
                      }`}
                    >
                      {f.name.split(' ')[0]}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 self-end md:self-center shrink-0">
              <button
                onClick={() => handleCopy(cronInput)}
                className="px-3.5 py-2 bg-[var(--primary)] hover:opacity-90 active:opacity-80 text-white font-medium rounded-xl text-xs sm:text-sm flex items-center gap-2 shadow-xs transition-[transform,background-color,border-color,color,box-shadow,opacity] cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4 text-white" /> : <Copy className="w-4 h-4 text-white" />}
                <span>{copied ? tr('Copied', '已复制', 'コピー済み') : tr('Copy expression', '复制表达式', '式をコピー')}</span>
              </button>
            </div>
          </div>

          {/* Manual Input Bar */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 dark:text-slate-400 shrink-0 font-medium">{tr('Quick edit / input:', '快速编辑或直接输入:', '直接入力:')}</span>
            <input
              type="text"
              value={cronInput}
              onChange={(e) => setCronInput(e.target.value)}
              placeholder={
                standardMode === 'linux5'
                  ? tr('min hr dom mon dow (e.g. 0 9 * * 1-5)', '分 时 日 月 周 (例: 0 30 9 * * 1-5)', '分 時 日 月 曜 (例: 0 9 * * 1-5)')
                  : standardMode === 'spring6'
                  ? tr('sec min hr dom mon dow (e.g. 0 30 9 * * 1-5)', '秒 分 时 日 月 周 (例: 0 30 9 * * 1-5)', '秒 分 時 日 月 曜 (例: 0 30 9 * * 1-5)')
                  : tr('sec min hr dom mon dow year (e.g. 0 30 9 * * 1-5 2025)', '秒 分 时 日 月 周 年 (例: 0 30 9 * * 1-5 2025)', '秒 分 時 日 月 曜 年 (例: 0 30 9 * * 1-5 2025)')
              }
              className="flex-1 px-3.5 py-2 bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 font-mono text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[rgba(var(--primary-rgb),0.2)] focus:border-[var(--primary)] tracking-wider shadow-2xs"
            />
          </div>

          {/* Natural Language Meaning Banner */}
          <div className="p-3 sm:p-3.5 bg-[rgba(var(--primary-rgb),0.08)] rounded-xl border border-[rgba(var(--primary-rgb),0.22)] flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 text-[var(--primary)] shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
              <span className="font-bold text-[var(--primary)] mr-2">{tr('Plain-language summary:', '自然语言语义解释:', '実行スケジュール:')}</span>
              <span className="font-medium">{humanExplanation}</span>
            </div>
          </div>
        </div>

        {/* Visual Field Generator Card */}
        <div className="p-4 sm:p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-[var(--primary)]" />
              <span className="font-bold text-sm text-slate-900 dark:text-white">
                {tr('Visual field editor: ', '图形化可视化配置：', 'ビジュアル設定：')}
                {fieldBadges.find((b) => b.id === activeTab)?.name}
              </span>
            </div>
            <div className="flex items-center gap-1 overflow-x-auto">
              {fieldBadges.map((f) => (
                <button
                  key={f.id}
                  onClick={() => setActiveTab(f.id)}
                  className={`px-2 py-1 text-xs rounded-lg transition-[transform,background-color,border-color,color,box-shadow,opacity] ${
                    activeTab === f.id
                      ? 'bg-[var(--primary)] text-white font-bold'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                  }`}
                >
                  {f.name.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>

          {renderFieldEditor()}
        </div>

        {/* Two-Column Grid: Next Executions + Common Presets */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Upcoming Real Execution Timeline */}
          <div className="p-4 sm:p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[var(--primary)]" />
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                  {tr('Next 8 execution times', '未来 8 次真实执行推算', '次回 8 件の実行予定')}
                </h3>
              </div>
              <span className="text-xs text-slate-400">{tr('Computed locally', '基于纯前端本地算法推演', 'ローカルで計算')}</span>
            </div>

            <div className="space-y-2">
              {nextExecutions.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400">
                  {tr('Unable to compute schedule. Check for invalid or conflicting fields (e.g. day and weekday both set).', '无法计算执行计划，请检查 Cron 表达式是否包含冲突（如日与周同时指定导致无解）', '実行予定を計算できません。競合や不正な値（日と曜日の同時指定など）を確認してください。')}
                </div>
              ) : (
                nextExecutions.map((item, index) => (
                  <div
                    key={index}
                    className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/60 flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-[rgba(var(--primary-rgb),0.12)] text-[var(--primary)] flex items-center justify-center font-bold text-[10px]">
                        {index + 1}
                      </span>
                      <span className="font-mono text-slate-800 dark:text-slate-200 font-semibold">
                        {item.formatted}
                      </span>
                    </div>
                    <span className="text-slate-400 font-medium text-[11px]">{item.relative}</span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Quick Presets Catalog */}
          <div className="p-4 sm:p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-500" />
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                  {tr('Common Cron presets', '高频常用 Cron 模版预设', 'よく使う Cron プリセット')}
                </h3>
              </div>
              <span className="text-xs text-slate-400">{tr('Click any preset to load', '点击任意模版即刻载入', 'クリックして適用')}</span>
            </div>

            <div className="space-y-4 max-h-[380px] overflow-y-auto pr-1">
              {presetsCategories.map((cat, catIdx) => (
                <div key={catIdx} className="space-y-1.5">
                  <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    {cat.category}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {cat.items.map((preset, pIdx) => (
                      <button
                        key={pIdx}
                        onClick={() => {
                          setCronInput(preset.expr);
                          showToast(tr(`Applied preset: ${preset.label}`, `已应用预设：${preset.label}`, `プリセットを適用しました: ${preset.label}`));
                        }}
                        className="p-2.5 text-left rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-[rgba(var(--primary-rgb),0.08)] border border-slate-200/80 dark:border-slate-700/60 hover:border-[rgba(var(--primary-rgb),0.35)] transition-[transform,background-color,border-color,color,box-shadow,opacity] group"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 group-hover:text-[var(--primary)]">
                            {preset.label}
                          </span>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-500">
                            {preset.expr}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400 mt-1 line-clamp-1">
                          {preset.desc}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Cron Rules and Syntax Guide (Card) */}
        <div className="p-4 sm:p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-indigo-500" />
              <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                {tr('Cron syntax reference', 'Cron 规则速查与语法结构详解', 'Cron 構文リファレンス')}
              </h3>
            </div>
            <button
              onClick={() => setShowRulesGuide(!showRulesGuide)}
              className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              {showRulesGuide ? tr('Hide guide', '收起指南', '閉じる') : tr('Show guide', '展开指南', '表示する')}
            </button>
          </div>

          {showRulesGuide && (
            <div className="space-y-4 pt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {/* Field order diagram */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
                  <thead>
                    <tr className="bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200">
                      <th className="p-2.5 border border-slate-200 dark:border-slate-700">{tr('Position', '字段位置', '位置')}</th>
                      <th className="p-2.5 border border-slate-200 dark:border-slate-700">{tr('Field', '字段名称', 'フィールド')}</th>
                      <th className="p-2.5 border border-slate-200 dark:border-slate-700">{tr('Allowed Values', '允许值范围', '許可値')}</th>
                      <th className="p-2.5 border border-slate-200 dark:border-slate-700">{tr('Special Chars', '支持的通配符', '特殊文字')}</th>
                      <th className="p-2.5 border border-slate-200 dark:border-slate-700">{tr('Platforms', '适用平台', '対応環境')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                    <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-mono">1</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-semibold text-[var(--primary)]">{tr('Seconds', '秒 (Seconds)', '秒 (Seconds)')}</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-mono">0 - 59</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-mono">, - * /</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700">{tr('Spring, Quartz (6/7-field)', 'Spring, Quartz (6/7位)', 'Spring, Quartz (6/7項目)')}</td>
                    </tr>
                    <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-mono">{tr('1 or 2', '1 或 2', '1 または 2')}</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-semibold">{tr('Minutes', '分 (Minutes)', '分 (Minutes)')}</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-mono">0 - 59</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-mono">, - * /</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700">{tr('All platforms', '全部平台通用', '全環境共通')}</td>
                    </tr>
                    <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-mono">{tr('2 or 3', '2 或 3', '2 または 3')}</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-semibold">{tr('Hours', '时 (Hours)', '時 (Hours)')}</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-mono">0 - 23</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-mono">, - * /</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700">{tr('All platforms', '全部平台通用', '全環境共通')}</td>
                    </tr>
                    <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-mono">{tr('3 or 4', '3 或 4', '3 または 4')}</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-semibold">{tr('Day of Month', '日 (Day of Month)', '日 (Day of Month)')}</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-mono">1 - 31</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-mono">, - * ? / L W</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700">{tr('All platforms', '全部平台通用', '全環境共通')}</td>
                    </tr>
                    <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-mono">{tr('4 or 5', '4 或 5', '4 または 5')}</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-semibold">{tr('Month', '月 (Month)', '月 (Month)')}</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-mono">{tr('1 - 12 or JAN-DEC', '1 - 12 或 JAN-DEC', '1 - 12 / JAN-DEC')}</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-mono">, - * /</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700">{tr('All platforms', '全部平台通用', '全環境共通')}</td>
                    </tr>
                    <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-mono">{tr('5 or 6', '5 或 6', '5 または 6')}</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-semibold">{tr('Day of Week', '周 (Day of Week)', '曜日 (Day of Week)')}</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-mono">{tr('0 - 7 or SUN-SAT', '0 - 7 或 SUN-SAT', '0 - 7 / SUN-SAT')}</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-mono">, - * ? / L #</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700">{tr('All platforms', '全部平台通用', '全環境共通')}</td>
                    </tr>
                    <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-mono">7</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-semibold text-sky-600 dark:text-sky-400">{tr('Year (Optional)', '年 (Year) [可选]', '年 (Year) [任意]')}</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-mono">1970 - 2099</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-mono">, - * /</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700">{tr('Quartz 7-field', 'Quartz 7位标准', 'Quartz 7項目')}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Special Characters Explanation */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700">
                  <div className="font-semibold text-slate-800 dark:text-slate-200 mb-1 flex items-center gap-1.5">
                    <span className="font-mono px-1.5 py-0.5 rounded bg-[rgba(var(--primary-rgb),0.12)] text-[var(--primary)] font-bold">*</span>
                    <span>{tr('Wildcard (Every)', '通配符 (Every)', 'ワイルドカード (Every)')}</span>
                  </div>
                  <p className="text-slate-500">{tr('Matches every possible value in the field. For example, * in minutes means every minute.', '匹配该字段的所有可能值。例如分钟字段上的 * 表示每分钟。', 'すべての値に一致します。例: 分の * は毎分を意味します。')}</p>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700">
                  <div className="font-semibold text-slate-800 dark:text-slate-200 mb-1 flex items-center gap-1.5">
                    <span className="font-mono px-1.5 py-0.5 rounded bg-[rgba(var(--primary-rgb),0.12)] text-[var(--primary)] font-bold">?</span>
                    <span>{tr('Unspecified', '不指定值 (Unspecified)', '指定なし (Unspecified)')}</span>
                  </div>
                  <p className="text-slate-500">{tr('Used only in Day of Month and Day of Week to avoid conflict when specifying one of them.', '仅在日 (Day of Month) 和星期 (Day of Week) 中使用，用于解决两个字段之间的互斥冲突。', '日と曜日のみで使用し、2つの項目間の排他競合を回避します。')}</p>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700">
                  <div className="font-semibold text-slate-800 dark:text-slate-200 mb-1 flex items-center gap-1.5">
                    <span className="font-mono px-1.5 py-0.5 rounded bg-[rgba(var(--primary-rgb),0.12)] text-[var(--primary)] font-bold">/</span>
                    <span>{tr('Step increment', '步长递增 (Step)', 'ステップ間隔 (Step)')}</span>
                  </div>
                  <p className="text-slate-500">{tr('Format: [start]/[step]. For example, 0/15 in minutes runs at 0, 15, 30, and 45.', '格式为 [起始值]/[步长]。例如在分钟上 0/15 表示从第 0 分钟开始，每隔 15 分钟触发一次。', '形式: [開始]/[間隔]。例: 分の 0/15 は 0, 15, 30, 45 分に実行されます。')}</p>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700">
                  <div className="font-semibold text-slate-800 dark:text-slate-200 mb-1 flex items-center gap-1.5">
                    <span className="font-mono px-1.5 py-0.5 rounded bg-[rgba(var(--primary-rgb),0.12)] text-[var(--primary)] font-bold">-</span>
                    <span>{tr('Range', '连续区间 (Range)', '連続範囲 (Range)')}</span>
                  </div>
                  <p className="text-slate-500">{tr('Defines an inclusive range. For example, 9-18 in hours runs every hour from 9 AM to 6 PM.', '指定一个闭区间。例如在小时上的 9-18 表示 9 点到 18 点之间的每个小时整点执行。', '閉区間を指定します。例: 時の 9-18 は 9 時〜18 時の毎正時に実行されます。')}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </ToolLayout>
  );
};
