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
    category: 'Spring / Quartz (6位)',
    items: [
      { label: '每 10 秒执行一次', expr: '*/10 * * * * *', desc: '高频任务心跳或队列消费' },
      { label: '每半分钟整点', expr: '0,30 * * * * *', desc: '在每分钟的 0 秒和 30 秒执行' },
      { label: '工作日早 08:30:00', expr: '0 30 8 * * 1-5', desc: '精确到秒的任务调度' },
      { label: '每月最后一天 23:59:59', expr: '59 59 23 L * ?', desc: '月末结账终极封账' },
    ],
  },
];

type ActiveField = 'second' | 'minute' | 'hour' | 'dom' | 'month' | 'dow';

export const CronTool: React.FC = () => {
  const { showToast } = useApp();
  const [cronInput, setCronInput] = useState('0 30 9 * * 1-5');
  const [hasSeconds, setHasSeconds] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveField>('minute');
  const [copied, setCopied] = useState(false);
  const [showRulesGuide, setShowRulesGuide] = useState(true);

  // Parse input
  const parsed = useMemo(() => parseCronExpression(cronInput), [cronInput]);

  // Keep hasSeconds in sync when user enters 6 fields
  useEffect(() => {
    const parts = cronInput.trim().split(/\s+/);
    if (parts.length === 6 && !hasSeconds) {
      setHasSeconds(true);
    } else if (parts.length === 5 && hasSeconds) {
      setHasSeconds(false);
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

  // Helper to update specific field in cron
  const updateField = (field: ActiveField, val: string) => {
    const parts = cronInput.trim().split(/\s+/);
    if (hasSeconds) {
      // 6 parts: sec min hr dom mon dow
      const p = parts.length === 6 ? [...parts] : ['0', ...parts];
      if (field === 'second') p[0] = val;
      if (field === 'minute') p[1] = val;
      if (field === 'hour') p[2] = val;
      if (field === 'dom') p[3] = val;
      if (field === 'month') p[4] = val;
      if (field === 'dow') p[5] = val;
      setCronInput(p.join(' '));
    } else {
      // 5 parts: min hr dom mon dow
      const p = parts.length === 5 ? [...parts] : parts.slice(parts.length - 5);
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
    return '*';
  };

  // Toggle 5/6 fields mode
  const handleToggleSeconds = (enable: boolean) => {
    setHasSeconds(enable);
    const parts = cronInput.trim().split(/\s+/);
    if (enable && parts.length === 5) {
      setCronInput(`0 ${cronInput.trim()}`);
      setActiveTab('second');
    } else if (!enable && parts.length === 6) {
      setCronInput(parts.slice(1).join(' '));
      setActiveTab('minute');
    }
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
            className={`p-2.5 rounded-lg border text-left flex items-start gap-2 transition-all ${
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
              className={`p-2.5 rounded-lg border text-left flex items-start gap-2 transition-all ${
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
                <div className="text-[11px] opacity-75">日与周互斥时使用</div>
              </div>
            </button>
          )}

          <button
            onClick={() => {
              if (activeTab === 'minute' || activeTab === 'second') updateField(activeTab, '*/5');
              else if (activeTab === 'hour') updateField(activeTab, '*/2');
              else updateField(activeTab, '*/3');
            }}
            className={`p-2.5 rounded-lg border text-left flex items-start gap-2 transition-all ${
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
              else updateField(activeTab, `${min}-${Math.min(min + 5, max)}`);
            }}
            className={`p-2.5 rounded-lg border text-left flex items-start gap-2 transition-all ${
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
              <div className="text-[11px] opacity-75">如范围从 A 到 B</div>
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
                const step = currentVal.split('/')[1] || '5';
                updateField(activeTab, `${s}/${step}`);
              }}
              className="w-16 px-2 py-1 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono text-center"
            />
            <span>{unit}开始，每隔</span>
            <input
              type="number"
              min={1}
              max={max}
              value={currentVal.split('/')[1] || '5'}
              onChange={(e) => {
                const step = e.target.value;
                const start = currentVal.split('/')[0] || '*';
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
            <span>周期从第</span>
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
              className="w-16 px-2 py-1 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono text-center"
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
              className="w-16 px-2 py-1 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono text-center"
            />
            <span>{unit}之间连续执行</span>
          </div>
        )}

        {/* Specific Multi-select Matrix */}
        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                指定具体{unit} (多选点选)：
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

          <div className="grid grid-cols-6 sm:grid-cols-10 md:grid-cols-12 gap-1.5 max-h-48 overflow-y-auto p-2 bg-slate-50 dark:bg-slate-800/30 rounded-xl border border-slate-200/80 dark:border-slate-800">
            {Array.from({ length: max - min + 1 }, (_, i) => min + i).map((num) => {
              const active = selectedNums.includes(num);
              let label = String(num).padStart(2, '0');
              if (activeTab === 'dow') {
                const weekArr = ['', '周一', '周二', '周三', '周四', '周五', '周六', '周日'];
                label = weekArr[num] || String(num);
              } else if (activeTab === 'month') {
                label = `${num}月`;
              }
              return (
                <button
                  key={num}
                  onClick={() => toggleNum(num)}
                  className={`py-1.5 px-1 rounded-md text-xs font-mono font-medium transition-all ${
                    active
                      ? 'bg-emerald-500 text-white shadow-xs scale-102'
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

  const fieldBadges: { id: ActiveField; name: string; val: string; required: boolean }[] = [
    ...(hasSeconds
      ? [{ id: 'second' as ActiveField, name: '秒 (Seconds)', val: parsed.seconds || '0', required: true }]
      : []),
    { id: 'minute', name: '分 (Minutes)', val: parsed.minutes, required: true },
    { id: 'hour', name: '时 (Hours)', val: parsed.hours, required: true },
    { id: 'dom', name: '日 (Day of Month)', val: parsed.dayOfMonth, required: true },
    { id: 'month', name: '月 (Month)', val: parsed.month, required: true },
    { id: 'dow', name: '周 (Day of Week)', val: parsed.dayOfWeek, required: true },
  ];

  return (
    <ToolLayout
      tool={toolMeta}
      onClear={() => setCronInput(hasSeconds ? '0 * * * * *' : '* * * * *')}
      onLoadSample={() => setCronInput(toolMeta.sampleInput || '0 30 9 * * 1-5')}
      statusBar={
        <div className="flex items-center gap-4 flex-wrap text-xs">
          <span className="font-semibold text-emerald-600 dark:text-emerald-400">
            {parsed.isValid ? '✓ 表达式语法有效' : '⚠ 表达式语法有误'}
          </span>
          <span>模式: {hasSeconds ? '6 位字段 (Spring / Quartz)' : '5 位字段 (Linux Crontab / k8s)'}</span>
          <span>推演结果: 未来 8 次运行时间已就绪</span>
        </div>
      }
    >
      <div className="flex flex-col h-full gap-4">
        {/* Main Display & Interactive Input Banner */}
        <div className="p-4 sm:p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-emerald-500 shrink-0" />
              <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                Cron 表达式生成与实时解析
              </h2>
            </div>

            {/* 5 / 6 Field Format Toggle */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 font-medium">调度标准:</span>
              <div className="inline-flex rounded-lg p-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs">
                <button
                  onClick={() => handleToggleSeconds(false)}
                  className={`px-2.5 py-1 rounded-md font-medium transition-all ${
                    !hasSeconds
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Linux 5 位 (分 时 日 月 周)
                </button>
                <button
                  onClick={() => handleToggleSeconds(true)}
                  className={`px-2.5 py-1 rounded-md font-medium transition-all ${
                    hasSeconds
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Spring / Quartz 6 位 (含秒)
                </button>
              </div>
            </div>
          </div>

          {/* Main Input Box */}
          <div className="relative flex items-center">
            <input
              type="text"
              value={cronInput}
              onChange={(e) => setCronInput(e.target.value)}
              placeholder={hasSeconds ? '秒 分 时 日 月 周' : '分 时 日 月 周'}
              className="w-full pl-4 pr-24 py-3 bg-slate-50 dark:bg-slate-800/80 rounded-xl border-2 border-slate-200 dark:border-slate-700 focus:border-emerald-500 dark:focus:border-emerald-500 font-mono text-base sm:text-lg text-slate-900 dark:text-white focus:outline-none transition-all shadow-inner tracking-wider"
            />
            <button
              onClick={() => handleCopy(cronInput)}
              className="absolute right-2 px-3 py-1.5 bg-white dark:bg-slate-700 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-50 flex items-center gap-1.5 shadow-2xs"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? '已复制' : '复制'}</span>
            </button>
          </div>

          {/* Field Pills for direct navigation */}
          <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-2">
            {fieldBadges.map((f) => {
              const active = activeTab === f.id;
              return (
                <button
                  key={f.id}
                  onClick={() => setActiveTab(f.id)}
                  className={`p-2 rounded-xl text-left border transition-all ${
                    active
                      ? 'bg-emerald-500/10 border-emerald-500 dark:border-emerald-400'
                      : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200/80 dark:border-slate-800 hover:border-slate-300'
                  }`}
                >
                  <div className="text-[11px] font-medium text-slate-400 truncate">{f.name}</div>
                  <div className="text-sm font-mono font-bold text-slate-800 dark:text-slate-100 truncate mt-0.5">
                    {f.val}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Natural Language Meaning */}
          <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/30 rounded-xl border border-emerald-200 dark:border-emerald-900/60 flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-emerald-950 dark:text-emerald-200 leading-relaxed font-medium">
              <span className="font-bold mr-1.5">人性化解释:</span>
              {humanExplanation}
            </div>
          </div>
        </div>

        {/* Interactive Field Visual Generator */}
        <div className="p-4 sm:p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-emerald-500" />
              <span className="font-bold text-sm text-slate-900 dark:text-white">
                图形化可视化配置：
                {fieldBadges.find((b) => b.id === activeTab)?.name}
              </span>
            </div>
            <span className="text-xs text-slate-400">点击上方任意字段胶囊可快速切换配置</span>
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
              <span className="text-xs text-slate-400">基于纯前端时间算法推演</span>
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
                    className="flex items-center justify-between p-2.5 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800 text-xs font-mono"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-bold flex items-center justify-center text-[10px]">
                        {index + 1}
                      </span>
                      <span className="text-slate-700 dark:text-slate-200 font-medium">
                        {item.formatted}
                      </span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-white dark:bg-slate-700 text-slate-500 dark:text-slate-300 border border-slate-200 dark:border-slate-600 text-[11px]">
                      {item.relative}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Presets Library */}
          <div className="p-4 sm:p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-500" />
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                  精选高频 Cron 场景库
                </h3>
              </div>
              <span className="text-xs text-slate-400">点击一键套用</span>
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
                        className="p-2.5 text-left rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 border border-slate-200/80 dark:border-slate-700/60 hover:border-emerald-300 transition-all group"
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
              className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline"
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
                      <td className="p-2.5 border border-slate-200 dark:border-slate-700">Spring, Quartz (6位)</td>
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
                  </tbody>
                </table>
              </div>

              {/* Special characters explanation grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800 space-y-1">
                  <div className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <span className="px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900/60 font-mono text-emerald-800 dark:text-emerald-300">
                      * (星号)
                    </span>
                    <span>通配所有有效值</span>
                  </div>
                  <p className="text-slate-500 dark:text-slate-400">
                    在相应字段代表每个时刻都会匹配。如在分字段表示每分钟，在时字段表示每小时。
                  </p>
                </div>

                <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800 space-y-1">
                  <div className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <span className="px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900/60 font-mono text-emerald-800 dark:text-emerald-300">
                      ? (问号)
                    </span>
                    <span>不指定冲突字段</span>
                  </div>
                  <p className="text-slate-500 dark:text-slate-400">
                    仅用于“日”或“周”字段。因为指定了某月的某一天与指定星期几可能产生冲突，当其中一个明确时，另一个通常用 ? 占位。
                  </p>
                </div>

                <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800 space-y-1">
                  <div className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <span className="px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900/60 font-mono text-emerald-800 dark:text-emerald-300">
                      / (斜杠)
                    </span>
                    <span>等差递增步长</span>
                  </div>
                  <p className="text-slate-500 dark:text-slate-400">
                    表示数值的起始递增量。如在分钟字段 <code className="font-mono">*/15</code> 表示从 0 开始每隔 15 分钟执行一次。
                  </p>
                </div>

                <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800 space-y-1">
                  <div className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <span className="px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900/60 font-mono text-emerald-800 dark:text-emerald-300">
                      - 与 , (连字符与逗号)
                    </span>
                    <span>区间范围与枚举</span>
                  </div>
                  <p className="text-slate-500 dark:text-slate-400">
                    <code className="font-mono">1-5</code> 代表 1 到 5 连续区间；<code className="font-mono">1,3,5</code> 代表仅在 1、3、5 这三个具体点触发。
                  </p>
                </div>
              </div>

              {/* Tips for Avoid Pitfalls */}
              <div className="p-3.5 bg-amber-50 dark:bg-amber-950/30 rounded-xl border border-amber-200/80 dark:border-amber-900/60 text-amber-900 dark:text-amber-200 space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <Info className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>避坑提示与平台差异：</span>
                </div>
                <ul className="list-disc list-inside space-y-1 text-[11px] opacity-90 pl-1">
                  <li><strong>星期日定义：</strong> Linux crontab 中 0 和 7 均代表周日；而在 Java Quartz 中 1 代表周日，7 代表周六。</li>
                  <li><strong>日与周互斥：</strong> 当在 Linux 中同时指定“日”与“周”时，通常为 OR（满足其一即执行）；而在 Spring/Quartz 中，通常必须把另一项设为 <code className="font-mono">?</code>。</li>
                  <li><strong>跨系统部署：</strong> Kubernetes CronJob、Linux Crontab 严格只支持 5 位；Spring @Scheduled 默认支持 6 位。</li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </ToolLayout>
  );
};
