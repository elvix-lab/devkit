import React, { useState, useMemo, useEffect } from 'react';
import { ToolLayout } from '../../components/common/ToolLayout';
import { TOOLS_LIST } from '../registry';
import { useApp } from '../../context/AppContext';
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
  explainCronChinese,
  calculateNextExecutions,
  ParsedCron,
} from './cron/cronParser';

const toolMeta = TOOLS_LIST.find((t) => t.id === 'cron-parser')!;

const PRESETS_CATEGORIES = [
  {
    category: '常用与高频',
    items: [
      { label: '每分钟执行', expr: '* * * * *', desc: '每分钟第 0 秒执行一次' },
      { label: '每 5 分钟', expr: '*/5 * * * *', desc: '如 00:05, 00:10 等' },
      { label: '每 15 分钟', expr: '*/15 * * * *', desc: '每刻钟执行一次' },
      { label: '每 30 分钟', expr: '*/30 * * * *', desc: '每半小时整点执行' },
      { label: '每小时整点', expr: '0 * * * *', desc: '每小时的第 0 分钟触发' },
      { label: '每 2 小时整点', expr: '0 */2 * * *', desc: '偶数小时整点执行' },
    ],
  },
  {
    category: '日常运维与备份',
    items: [
      { label: '每天午夜 00:00', expr: '0 0 * * *', desc: '每日凌晨跨天结算、归档与备份' },
      { label: '每天凌晨 02:30', expr: '30 2 * * *', desc: '业务低峰期数据库离线全量备份' },
      { label: '工作日早晨 09:00', expr: '0 9 * * 1-5', desc: '周一到周五上班早间播报' },
      { label: '工作日下午 18:00', expr: '0 18 * * 1-5', desc: '工作日下班工时提醒与打卡结算' },
      { label: '每周日晚 23:30', expr: '30 23 * * 0', desc: '周末系统维护与周报汇总' },
      { label: '每月 1 号凌晨 01:00', expr: '0 1 1 * *', desc: '每月第一天初次账单生成' },
    ],
  },
  {
    category: 'Spring / Quartz (6位含秒)',
    items: [
      { label: '每 10 秒执行一次', expr: '*/10 * * * * *', desc: '高频任务心跳或队列消费' },
      { label: '每半分钟整点', expr: '0,30 * * * * *', desc: '在每分钟的 0 秒和 30 秒执行' },
      { label: '工作日早 08:30:00', expr: '0 30 8 * * 1-5', desc: '精确到秒的任务调度' },
      { label: '每月最后一天 23:59:59', expr: '59 59 23 L * ?', desc: '月末结账终极封账' },
    ],
  },
  {
    category: 'Quartz 7 位调度 (含年份)',
    items: [
      { label: '2025-2030 年工作日早 9 点', expr: '0 0 9 ? * 1-5 2025-2030', desc: '指定年份范围内的周一至周五执行' },
      { label: '2026 年跨年夜', expr: '59 59 23 31 12 ? 2026', desc: '在 2026 年末执行' },
      { label: '从 2025 年起每 2 年一次', expr: '0 0 0 1 1 ? 2025/2', desc: '双数年份元旦系统维护' },
      { label: '2025-2028 年每月 15 号', expr: '0 0 12 15 * ? 2025-2028', desc: '周期合同每月固定时刻' },
    ],
  },
];

type StandardMode = 'linux5' | 'spring6' | 'quartz7';
type ActiveField = 'second' | 'minute' | 'hour' | 'dom' | 'month' | 'dow' | 'year';

export const CronTool: React.FC = () => {
  const { showToast } = useApp();
  const [cronInput, setCronInput] = useState('0 30 9 * * 1-5');
  const [standardMode, setStandardMode] = useState<StandardMode>('spring6');
  const [activeTab, setActiveTab] = useState<ActiveField>('minute');
  const [copied, setCopied] = useState(false);
  const [showRulesGuide, setShowRulesGuide] = useState(true);

  // Parse input
  const parsed = useMemo(() => parseCronExpression(cronInput), [cronInput]);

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
  const humanExplanation = useMemo(() => explainCronChinese(parsed), [parsed]);

  // Calculate upcoming real execution dates
  const nextExecutions = useMemo(() => {
    return calculateNextExecutions(cronInput, 8);
  }, [cronInput]);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    showToast('已复制 Cron 表达式');
    setTimeout(() => setCopied(false), 2000);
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
    let unit = '分钟';
    let allowQuestion = false;

    if (activeTab === 'second') {
      min = 0;
      max = 59;
      unit = '秒';
    } else if (activeTab === 'minute') {
      min = 0;
      max = 59;
      unit = '分钟';
    } else if (activeTab === 'hour') {
      min = 0;
      max = 23;
      unit = '点 (小时)';
    } else if (activeTab === 'dom') {
      min = 1;
      max = 31;
      unit = '日 (号)';
      allowQuestion = true;
    } else if (activeTab === 'month') {
      min = 1;
      max = 12;
      unit = '月';
    } else if (activeTab === 'dow') {
      min = 1;
      max = 7;
      unit = '星期';
      allowQuestion = true;
    } else if (activeTab === 'year') {
      min = 2024;
      max = 2035;
      unit = '年';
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
                ? 'bg-emerald-500/10 border-emerald-500 text-emerald-800 dark:text-emerald-200 font-medium'
                : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
          >
            <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${isEvery ? 'border-emerald-500 bg-emerald-500' : 'border-slate-400'}`}>
              {isEvery && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
            </div>
            <div>
              <div className="font-semibold">每个{unit} (*)</div>
              <div className="text-[11px] opacity-75">通配任意时刻</div>
            </div>
          </button>

          {allowQuestion && (
            <button
              onClick={() => updateField(activeTab, '?')}
              className={`p-2.5 rounded-xl border text-left flex items-start gap-2 transition-[transform,background-color,border-color,color,box-shadow,opacity] ${
                isQuestion
                  ? 'bg-emerald-500/10 border-emerald-500 text-emerald-800 dark:text-emerald-200 font-medium'
                  : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${isQuestion ? 'border-emerald-500 bg-emerald-500' : 'border-slate-400'}`}>
                {isQuestion && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
              </div>
              <div>
                <div className="font-semibold">不指定 (?)</div>
                <div className="text-[11px] opacity-75">{activeTab === 'year' ? '不限定具体年份' : '日与周互斥时使用'}</div>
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
                ? 'bg-emerald-500/10 border-emerald-500 text-emerald-800 dark:text-emerald-200 font-medium'
                : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
          >
            <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${isStep ? 'border-emerald-500 bg-emerald-500' : 'border-slate-400'}`}>
              {isStep && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
            </div>
            <div>
              <div className="font-semibold">间隔步长 (/)</div>
              <div className="text-[11px] opacity-75">每隔固定步长执行</div>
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
                ? 'bg-emerald-500/10 border-emerald-500 text-emerald-800 dark:text-emerald-200 font-medium'
                : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
          >
            <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${isRange ? 'border-emerald-500 bg-emerald-500' : 'border-slate-400'}`}>
              {isRange && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
            </div>
            <div>
              <div className="font-semibold">连续区间 (-)</div>
              <div className="text-[11px] opacity-75">如从 A 到 B 年/时</div>
            </div>
          </button>
        </div>

        {/* Step Configuration Detail */}
        {isStep && (
          <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-700 text-xs flex items-center gap-3 flex-wrap">
            <span>从第</span>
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
            <span>{unit}开始，每隔</span>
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
            <span>个{unit}执行一次</span>
          </div>
        )}

        {/* Range Configuration Detail */}
        {isRange && (
          <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-700 text-xs flex items-center gap-3 flex-wrap">
            <span>周期从</span>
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
            <span>至</span>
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
            <span>{unit}之间连续执行</span>
          </div>
        )}

        {/* Specific Multi-select Matrix */}
        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                指定具体{unit} (多选快捷点选)：
              </span>
              <span className="text-slate-400">
                {selectedNums.length > 0 ? `已选中 ${selectedNums.length} 项` : '未单独指定'}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              {activeTab === 'dow' && (
                <button
                  onClick={() => updateField('dow', '1-5')}
                  className="px-2 py-0.5 text-[11px] rounded bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800"
                >
                  工作日 (周一至周五)
                </button>
              )}
              {activeTab === 'hour' && (
                <button
                  onClick={() => updateField('hour', '9-18')}
                  className="px-2 py-0.5 text-[11px] rounded bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800"
                >
                  工作时间 (9-18点)
                </button>
              )}
              {activeTab === 'year' && (
                <button
                  onClick={() => updateField('year', '2025,2026,2027')}
                  className="px-2 py-0.5 text-[11px] rounded bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800"
                >
                  近三年 (2025-2027)
                </button>
              )}
              <button
                onClick={selectAll}
                className="px-2 py-0.5 text-[11px] rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200"
              >
                全选
              </button>
              <button
                onClick={clearAll}
                className="px-2 py-0.5 text-[11px] rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200"
              >
                重置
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
                const weekArr = ['', '周一', '周二', '周三', '周四', '周五', '周六', '周日'];
                label = weekArr[num] || String(num);
              } else if (activeTab === 'month') {
                label = `${num}月`;
              } else if (activeTab === 'year') {
                label = `${num}年`;
              }
              return (
                <button
                  key={num}
                  onClick={() => toggleNum(num)}
                  className={`py-1.5 px-1 rounded-md text-xs font-mono font-medium transition-[transform,background-color,border-color,color,box-shadow,opacity] ${
                    active
                      ? 'bg-emerald-500 text-white shadow-xs scale-102 font-bold'
                      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700/60 hover:border-emerald-400'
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
      ? [{ id: 'second' as ActiveField, name: '秒 (Seconds)', val: parsed.seconds || '0', color: 'cyan' }]
      : []),
    { id: 'minute', name: '分 (Minutes)', val: parsed.minutes, color: 'emerald' },
    { id: 'hour', name: '时 (Hours)', val: parsed.hours, color: 'amber' },
    { id: 'dom', name: '日 (Day of Month)', val: parsed.dayOfMonth, color: 'indigo' },
    { id: 'month', name: '月 (Month)', val: parsed.month, color: 'purple' },
    { id: 'dow', name: '周 (Day of Week)', val: parsed.dayOfWeek, color: 'pink' },
    ...(standardMode === 'quartz7'
      ? [{ id: 'year' as ActiveField, name: '年 (Year)', val: parsed.year || '*', color: 'sky' }]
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
            {parsed.isValid ? '✓ 表达式语法校验通过' : '⚠ 表达式语法格式有误'}
          </span>
          <span>
            调度标准: {standardMode === 'linux5' ? 'Linux Crontab 5 位 (分 时 日 月 周)' : standardMode === 'spring6' ? 'Spring / Quartz 6 位 (秒 分 时 日 月 周)' : 'Quartz 7 位 (秒 分 时 日 月 周 年)'}
          </span>
          <span>推演结果: 未来 8 次运行时间已就绪</span>
        </div>
      }
    >
      <div className="flex flex-col gap-4">
        {/* Harmonious Cron Expression Overview Card */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800/90 shadow-2xs p-4 sm:p-5 space-y-4">
          {/* Top Bar: Title & Standard Selector */}
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/80 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-slate-900 dark:text-white">
                    Cron 表达式解析与配置
                  </span>
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                      parsed.isValid
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800'
                        : 'bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-800'
                    }`}
                  >
                    {parsed.isValid ? '格式正确' : '格式有误'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:block">
                  点击各字段可在下方图形化生成面板中快捷调整
                </p>
              </div>
            </div>

            {/* Standard Mode Selector */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">调度标准:</span>
              <div className="inline-flex rounded-xl p-1 bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/60 text-xs">
                <button
                  onClick={() => handleStandardChange('linux5')}
                  className={`px-2.5 py-1 rounded-lg font-medium transition-[transform,background-color,border-color,color,box-shadow,opacity] cursor-pointer ${
                    standardMode === 'linux5'
                      ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 shadow-2xs font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  Linux 5位
                </button>
                <button
                  onClick={() => handleStandardChange('spring6')}
                  className={`px-2.5 py-1 rounded-lg font-medium transition-[transform,background-color,border-color,color,box-shadow,opacity] cursor-pointer ${
                    standardMode === 'spring6'
                      ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 shadow-2xs font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  Spring 6位 (含秒)
                </button>
                <button
                  onClick={() => handleStandardChange('quartz7')}
                  className={`px-2.5 py-1 rounded-lg font-medium transition-[transform,background-color,border-color,color,box-shadow,opacity] cursor-pointer ${
                    standardMode === 'quartz7'
                      ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 shadow-2xs font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  Quartz 7位 (含年)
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
                        ? 'bg-emerald-500 text-white border-emerald-600 shadow-sm ring-2 ring-emerald-500/20'
                        : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 border-slate-200/90 dark:border-slate-700/80 hover:border-emerald-300 dark:hover:border-emerald-700 hover:bg-slate-50/80'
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
                        active ? 'text-emerald-100 font-semibold' : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-600'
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
                className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white font-medium rounded-xl text-xs sm:text-sm flex items-center gap-2 shadow-xs transition-[transform,background-color,border-color,color,box-shadow,opacity] cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4 text-white" /> : <Copy className="w-4 h-4 text-white" />}
                <span>{copied ? '已复制' : '复制表达式'}</span>
              </button>
            </div>
          </div>

          {/* Manual Input Bar */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 dark:text-slate-400 shrink-0 font-medium">快速编辑或直接输入:</span>
            <input
              type="text"
              value={cronInput}
              onChange={(e) => setCronInput(e.target.value)}
              placeholder={
                standardMode === 'linux5'
                  ? '分 时 日 月 周 (例: 0 30 9 * * 1-5)'
                  : standardMode === 'spring6'
                  ? '秒 分 时 日 月 周 (例: 0 30 9 * * 1-5)'
                  : '秒 分 时 日 月 周 年 (例: 0 30 9 * * 1-5 2025)'
              }
              className="flex-1 px-3.5 py-2 bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 font-mono text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 tracking-wider shadow-2xs"
            />
          </div>

          {/* Natural Language Meaning Banner */}
          <div className="p-3 sm:p-3.5 bg-emerald-50/70 dark:bg-emerald-950/30 rounded-xl border border-emerald-200/80 dark:border-emerald-800/60 flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-emerald-900 dark:text-emerald-200 leading-relaxed">
              <span className="font-bold text-emerald-700 dark:text-emerald-400 mr-2">自然语言语义解释:</span>
              <span className="font-medium">{humanExplanation}</span>
            </div>
          </div>
        </div>

        {/* Visual Field Generator Card */}
        <div className="p-4 sm:p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-emerald-500" />
              <span className="font-bold text-sm text-slate-900 dark:text-white">
                图形化可视化配置：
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
                      ? 'bg-emerald-500 text-white font-bold'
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
                <Calendar className="w-4 h-4 text-emerald-500" />
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                  未来 8 次真实执行推算
                </h3>
              </div>
              <span className="text-xs text-slate-400">基于纯前端本地算法推演</span>
            </div>

            <div className="space-y-2">
              {nextExecutions.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400">
                  无法计算执行计划，请检查 Cron 表达式是否包含冲突（如日与周同时指定导致无解）
                </div>
              ) : (
                nextExecutions.map((item, index) => (
                  <div
                    key={index}
                    className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/60 flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-[10px]">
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
                  高频常用 Cron 模版预设
                </h3>
              </div>
              <span className="text-xs text-slate-400">点击任意模版即刻载入</span>
            </div>

            <div className="space-y-4 max-h-[380px] overflow-y-auto pr-1">
              {PRESETS_CATEGORIES.map((cat, catIdx) => (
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
                          showToast(`已应用预设：${preset.label}`);
                        }}
                        className="p-2.5 text-left rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 border border-slate-200/80 dark:border-slate-700/60 hover:border-emerald-300 transition-[transform,background-color,border-color,color,box-shadow,opacity] group"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 group-hover:text-emerald-600 dark:group-hover:text-emerald-400">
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
                Cron 规则速查与语法结构详解
              </h3>
            </div>
            <button
              onClick={() => setShowRulesGuide(!showRulesGuide)}
              className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              {showRulesGuide ? '收起指南' : '展开指南'}
            </button>
          </div>

          {showRulesGuide && (
            <div className="space-y-4 pt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {/* Field order diagram */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
                  <thead>
                    <tr className="bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200">
                      <th className="p-2.5 border border-slate-200 dark:border-slate-700">字段位置</th>
                      <th className="p-2.5 border border-slate-200 dark:border-slate-700">字段名称</th>
                      <th className="p-2.5 border border-slate-200 dark:border-slate-700">允许值范围</th>
                      <th className="p-2.5 border border-slate-200 dark:border-slate-700">支持的通配符</th>
                      <th className="p-2.5 border border-slate-200 dark:border-slate-700">适用平台</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                    <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-mono">1</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-semibold text-emerald-600 dark:text-emerald-400">秒 (Seconds)</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-mono">0 - 59</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-mono">, - * /</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700">Spring, Quartz (6/7位)</td>
                    </tr>
                    <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-mono">1 或 2</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-semibold">分 (Minutes)</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-mono">0 - 59</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-mono">, - * /</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700">全部平台通用</td>
                    </tr>
                    <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-mono">2 或 3</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-semibold">时 (Hours)</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-mono">0 - 23</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-mono">, - * /</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700">全部平台通用</td>
                    </tr>
                    <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-mono">3 或 4</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-semibold">日 (Day of Month)</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-mono">1 - 31</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-mono">, - * ? / L W</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700">全部平台通用</td>
                    </tr>
                    <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-mono">4 或 5</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-semibold">月 (Month)</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-mono">1 - 12 或 JAN-DEC</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-mono">, - * /</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700">全部平台通用</td>
                    </tr>
                    <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-mono">5 或 6</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-semibold">周 (Day of Week)</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-mono">0 - 7 或 SUN-SAT</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-mono">, - * ? / L #</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700">全部平台通用</td>
                    </tr>
                    <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-mono">7</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-semibold text-sky-600 dark:text-sky-400">年 (Year) [可选]</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-mono">1970 - 2099</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-mono">, - * /</td>
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700">Quartz 7位标准</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Special Characters Explanation */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700">
                  <div className="font-semibold text-slate-800 dark:text-slate-200 mb-1 flex items-center gap-1.5">
                    <span className="font-mono px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold">*</span>
                    <span>通配符 (Every)</span>
                  </div>
                  <p className="text-slate-500">匹配该字段的所有可能值。例如分钟字段上的 * 表示每分钟。</p>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700">
                  <div className="font-semibold text-slate-800 dark:text-slate-200 mb-1 flex items-center gap-1.5">
                    <span className="font-mono px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold">?</span>
                    <span>不指定值 (Unspecified)</span>
                  </div>
                  <p className="text-slate-500">仅在日 (Day of Month) 和星期 (Day of Week) 中使用，用于解决两个字段之间的互斥冲突。</p>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700">
                  <div className="font-semibold text-slate-800 dark:text-slate-200 mb-1 flex items-center gap-1.5">
                    <span className="font-mono px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold">/</span>
                    <span>步长递增 (Step)</span>
                  </div>
                  <p className="text-slate-500">格式为 [起始值]/[步长]。例如在分钟上 0/15 表示从第 0 分钟开始，每隔 15 分钟触发一次。</p>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700">
                  <div className="font-semibold text-slate-800 dark:text-slate-200 mb-1 flex items-center gap-1.5">
                    <span className="font-mono px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold">-</span>
                    <span>连续区间 (Range)</span>
                  </div>
                  <p className="text-slate-500">指定一个闭区间。例如在小时上的 9-18 表示 9 点到 18 点之间的每个小时整点执行。</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </ToolLayout>
  );
};
