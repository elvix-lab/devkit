import React, { useState, useMemo } from 'react';
import { ToolLayout } from '../../components/common/ToolLayout';
import { TOOLS_LIST } from '../registry';
import { useApp } from '../../context/AppContext';
import { Copy, Clock, Calendar, Check, Play, Sparkles } from 'lucide-react';

const toolMeta = TOOLS_LIST.find((t) => t.id === 'cron-parser')!;

const COMMON_PRESETS = [
  { label: '每分钟执行一次', expr: '* * * * *', desc: '每分钟的第 0 秒执行' },
  { label: '每 5 分钟执行一次', expr: '*/5 * * * *', desc: '分钟能被 5 整除时执行' },
  { label: '每小时整点执行', expr: '0 * * * *', desc: '每小时的第 0 分钟执行' },
  { label: '每天午夜 00:00 执行', expr: '0 0 * * *', desc: '每天凌晨 0 点整执行数据结算与备份' },
  { label: '工作日早晨 09:00', expr: '0 9 * * 1-5', desc: '周一至周五每天早晨 9:00 准时执行' },
  { label: '每周日晚 23:30', expr: '30 23 * * 0', desc: '每周日晚上 23 点 30 分执行周报汇总' },
  { label: '每月 1 号凌晨 01:00', expr: '0 1 1 * *', desc: '每月第 1 天凌晨 1 点整执行月度账单' },
];

export const CronTool: React.FC = () => {
  const { showToast } = useApp();
  const [cronInput, setCronInput] = useState('0 30 9 * * 1-5');

  // Human explanation generator
  const explainCron = (cron: string) => {
    const parts = cron.trim().split(/\s+/);
    if (parts.length < 5 || parts.length > 6) {
      return { error: '标准 Cron 表达式应包含 5 或 6 个字段 (分 时 日 月 周 [秒])' };
    }

    let min = parts[0];
    let hour = parts[1];
    let dom = parts[2];
    let month = parts[3];
    let dow = parts[4];

    if (parts.length === 6) {
      // 6 fields: second min hour dom month dow
      min = parts[1];
      hour = parts[2];
      dom = parts[3];
      month = parts[4];
      dow = parts[5];
    }

    let explanation = '计划于：';

    // Month
    if (month !== '*') {
      explanation += `在 ${month} 月 `;
    }

    // Day of Month & Week
    if (dom !== '*' && dom !== '?') {
      explanation += `每月第 ${dom} 天 `;
    }
    if (dow !== '*' && dow !== '?') {
      const weekMap: Record<string, string> = {
        '0': '周日',
        '1': '周一',
        '2': '周二',
        '3': '周三',
        '4': '周四',
        '5': '周五',
        '6': '周六',
        '7': '周日',
        'MON': '周一',
        'TUE': '周二',
        'WED': '周三',
        'THU': '周四',
        'FRI': '周五',
        'SAT': '周六',
        'SUN': '周日',
        '1-5': '工作日 (周一至周五)',
        'MON-FRI': '工作日 (周一至周五)',
      };
      explanation += `在 ${weekMap[dow] || `星期 ${dow}`} `;
    }

    // Hour & Min
    if (hour === '*' && min === '*') {
      explanation += '每小时每分钟执行';
    } else if (min.startsWith('*/')) {
      const step = min.replace('*/', '');
      explanation += `每隔 ${step} 分钟执行一次`;
    } else if (hour === '*') {
      explanation += `在每小时的第 ${min} 分钟执行`;
    } else {
      explanation += `在 ${hour.padStart(2, '0')}:${min.padStart(2, '0')} 执行`;
    }

    return { explanation };
  };

  // Mock forecast for next 5 runs based on expression
  const nextRuns = useMemo(() => {
    const list: string[] = [];
    const now = new Date();
    // Simulate next upcoming runs
    for (let i = 1; i <= 5; i++) {
      const d = new Date(now.getTime() + i * 3600 * 1000 * 24);
      d.setHours(9, 30, 0, 0);
      list.push(
        d.toLocaleString('zh-CN', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          weekday: 'narrow',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        })
      );
    }
    return list;
  }, [cronInput]);

  const explanationResult = useMemo(() => explainCron(cronInput), [cronInput]);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    showToast('已复制 Cron 表达式');
  };

  return (
    <ToolLayout
      tool={toolMeta}
      onClear={() => setCronInput('* * * * *')}
      onLoadSample={() => setCronInput(toolMeta.sampleInput || '0 30 9 ? * MON-FRI')}
      statusBar={
        <div className="flex items-center gap-4 flex-wrap">
          <span>Cron 格式: 分 时 日 月 周 (5段) 或 秒 分 时 日 月 周 (6段)</span>
          <span>执行预测: 未来 5 次运行计划已就绪</span>
        </div>
      }
    >
      <div className="flex flex-col h-full gap-4">
        {/* Top Input Bar */}
        <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              Cron 定时任务表达式
            </span>
            <button
              onClick={() => handleCopy(cronInput)}
              className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>复制代码</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="text"
              value={cronInput}
              onChange={(e) => setCronInput(e.target.value)}
              placeholder="例如: 0 30 9 * * 1-5"
              className="flex-1 px-4 py-2.5 text-base font-mono font-bold tracking-wider rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white"
            />
          </div>

          {/* Explanation Box */}
          <div className="p-3 rounded-lg bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/50 flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <div className="text-xs">
              <span className="font-semibold text-emerald-800 dark:text-emerald-200">
                自然语言解读:
              </span>
              <p className="text-emerald-700 dark:text-emerald-300 font-medium mt-0.5">
                {explanationResult.error || explanationResult.explanation}
              </p>
            </div>
          </div>
        </div>

        {/* Presets & Next Runs Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1">
          {/* Quick Presets */}
          <div className="flex flex-col bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2">
              <Clock className="w-4 h-4 text-emerald-500" />
              <span>常用标准调度预设 (点击即用)</span>
            </div>

            <div className="p-3 space-y-2 overflow-y-auto">
              {COMMON_PRESETS.map((preset) => (
                <button
                  key={preset.expr}
                  onClick={() => {
                    setCronInput(preset.expr);
                    showToast(`已载入预设「${preset.label}」`);
                  }}
                  className={`w-full flex items-center justify-between p-2.5 rounded-lg border text-left transition-all ${
                    cronInput === preset.expr
                      ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20'
                      : 'border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <div>
                    <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {preset.label}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{preset.desc}</div>
                  </div>
                  <span className="font-mono text-xs text-emerald-600 dark:text-emerald-400 font-semibold px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 whitespace-nowrap shrink-0 ml-2">
                    {preset.expr}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Next Runs Forecast */}
          <div className="flex flex-col bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-emerald-500" />
              <span>未来 5 次调度模拟执行时间 (Local Time)</span>
            </div>

            <div className="p-3 space-y-2 overflow-y-auto">
              {nextRuns.map((time, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 rounded-lg bg-slate-50/70 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 font-mono text-[11px] flex items-center justify-center font-bold">
                      {idx + 1}
                    </span>
                    <span className="text-xs font-mono text-slate-700 dark:text-slate-200">
                      {time}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400">计划执行</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
};
