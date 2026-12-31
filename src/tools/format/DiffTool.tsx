import React, { useState, useMemo } from 'react';
import { ToolLayout } from '../../components/common/ToolLayout';
import { TOOLS_LIST } from '../registry';
import { useApp } from '../../context/AppContext';
import * as Diff from 'diff';
import { Plus, Minus, Equal, ArrowLeftRight } from 'lucide-react';

const toolMeta = TOOLS_LIST.find((t) => t.id === 'code-diff')!;

const sampleOld = `function processPayment(user, amount) {
  if (!user || amount <= 0) {
    return false;
  }
  const tax = amount * 0.08;
  const total = amount + tax;
  
  // Legacy bank gateway
  sendToBank(user.id, total);
  logTransaction(user.id, amount, "PENDING");
  return true;
}`;

const sampleNew = `async function processPayment(user, amount, currency = "USD") {
  if (!user?.id || amount <= 0) {
    throw new ValidationError("Invalid user or amount");
  }
  const taxRate = getTaxRate(user.region);
  const tax = Number((amount * taxRate).toFixed(2));
  const total = amount + tax;
  
  // Modern secure payment flow
  const session = await paymentGateway.charge({
    userId: user.id,
    amount: total,
    currency,
  });
  await auditLog.record({ userId: user.id, total, status: session.status });
  return session;
}`;

export const DiffTool: React.FC = () => {
  const { showToast, tr } = useApp();
  const [oldText, setOldText] = useState(sampleOld);
  const [newText, setNewText] = useState(sampleNew);
  const [diffMode, setDiffMode] = useState<'lines' | 'words'>('lines');

  const diffResult = useMemo(() => {
    if (diffMode === 'lines') {
      return Diff.diffLines(oldText, newText);
    } else {
      return Diff.diffWords(oldText, newText);
    }
  }, [oldText, newText, diffMode]);

  const stats = useMemo(() => {
    let added = 0;
    let removed = 0;
    let unchanged = 0;
    diffResult.forEach((part) => {
      const count = part.count || 1;
      if (part.added) added += count;
      else if (part.removed) removed += count;
      else unchanged += count;
    });
    return { added, removed, unchanged };
  }, [diffResult]);

  const handleSwap = () => {
    const temp = oldText;
    setOldText(newText);
    setNewText(temp);
    showToast(tr('Swapped left and right content', '已交换两边文本内容', '左右の内容を入れ替えました'));
  };

  return (
    <ToolLayout
      tool={toolMeta}
      onClear={() => {
        setOldText('');
        setNewText('');
      }}
      onLoadSample={() => {
        setOldText(sampleOld);
        setNewText(sampleNew);
      }}
      statusBar={
        <div className="flex items-center gap-4 flex-wrap">
          <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
            <Plus className="w-3.5 h-3.5" /> {tr(`Added: ${stats.added}`, `新增: ${stats.added}`, `追加: ${stats.added}`)}
          </span>
          <span className="flex items-center gap-1 text-rose-600 dark:text-rose-400 font-medium">
            <Minus className="w-3.5 h-3.5" /> {tr(`Removed: ${stats.removed}`, `移除: ${stats.removed}`, `削除: ${stats.removed}`)}
          </span>
          <span className="flex items-center gap-1 text-slate-500">
            <Equal className="w-3.5 h-3.5" /> {tr(`Unchanged: ${stats.unchanged}`, `未改动: ${stats.unchanged}`, `変更なし: ${stats.unchanged}`)}
          </span>
          <span>
            {tr('Mode:', '模式:', 'モード:')}{' '}
            {diffMode === 'lines' ? tr('Lines', '逐行比对 (Lines)', '行単位') : tr('Words', '逐词比对 (Words)', '単語単位')}
          </span>
        </div>
      }
    >
      <div className="flex flex-col h-full gap-4">
        {/* Sub-toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center gap-2 flex-wrap text-xs">
            <span className="font-medium text-slate-500">{tr('Granularity:', '比对粒度:', '比較単位:')}</span>
            <div className="inline-flex rounded-lg p-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <button
                onClick={() => setDiffMode('lines')}
                className={`px-3 py-1 rounded-md transition-colors ${
                  diffMode === 'lines'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white font-medium shadow-xs'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                {tr('Line Diff', '逐行对比 (Line Diff)', '行比較')}
              </button>
              <button
                onClick={() => setDiffMode('words')}
                className={`px-3 py-1 rounded-md transition-colors ${
                  diffMode === 'words'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white font-medium shadow-xs'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                {tr('Word Diff', '逐词对比 (Word Diff)', '単語比較')}
              </button>
            </div>

            <button
              onClick={handleSwap}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 font-medium rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors border border-slate-200/80 dark:border-slate-700"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              <span>{tr('Swap', '交换新旧内容', '入れ替え')}</span>
            </button>
          </div>
        </div>

        {/* Two Input Editors */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Old Text */}
          <div className="flex flex-col bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2 border-b border-slate-200 dark:border-slate-800 bg-rose-50/50 dark:bg-rose-950/20 text-xs">
              <span className="font-semibold text-rose-700 dark:text-rose-400 flex items-center gap-1.5">
                <Minus className="w-3.5 h-3.5" /> {tr('Original (Old)', '原始版本 (Original / Old)', '変更前 (Old)')}
              </span>
              <span className="text-slate-400 font-mono">{tr(`${oldText.length} chars`, `${oldText.length} 字符`, `${oldText.length} 文字`)}</span>
            </div>
            <textarea
              value={oldText}
              onChange={(e) => setOldText(e.target.value)}
              placeholder={tr('Paste original text or code...', '粘贴旧版本文本或代码...', '変更前のテキストを貼り付け...')}
              className="w-full h-56 sm:h-60 lg:h-48 p-3.5 font-mono text-xs leading-relaxed bg-transparent resize-none focus:outline-none text-slate-800 dark:text-slate-200"
              spellCheck={false}
            />
          </div>

          {/* New Text */}
          <div className="flex flex-col bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2 border-b border-slate-200 dark:border-slate-800 bg-emerald-50/50 dark:bg-emerald-950/20 text-xs">
              <span className="font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                <Plus className="w-3.5 h-3.5" /> {tr('Modified (New)', '修改版本 (Modified / New)', '変更後 (New)')}
              </span>
              <span className="text-slate-400 font-mono">{tr(`${newText.length} chars`, `${newText.length} 字符`, `${newText.length} 文字`)}</span>
            </div>
            <textarea
              value={newText}
              onChange={(e) => setNewText(e.target.value)}
              placeholder={tr('Paste modified text or code...', '粘贴新版本文本或代码...', '変更後のテキストを貼り付け...')}
              className="w-full h-56 sm:h-60 lg:h-48 p-3.5 font-mono text-xs leading-relaxed bg-transparent resize-none focus:outline-none text-slate-800 dark:text-slate-200"
              spellCheck={false}
            />
          </div>
        </div>

        {/* Visual Diff Output Viewer */}
        <div className="flex-1 flex flex-col bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden min-h-[300px]">
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              {tr('Diff Inspector', '差异对比渲染视图 (Diff Inspector)', '差分プレビュー')}
            </span>
            <span className="text-[11px] text-slate-400">
              {tr('Green = added, Red = removed', '绿色为新增行/词，红色为已删除行/词', '緑=追加 / 赤=削除')}
            </span>
          </div>

          <div className="flex-1 p-4 overflow-x-auto font-mono text-xs leading-relaxed select-text space-y-0.5">
            {diffResult.length === 0 ? (
              <div className="text-slate-400 italic">{tr('Both inputs are identical.', '两段文本完全一致，未检测到差异。', '差分はありません。')}</div>
            ) : diffMode === 'lines' ? (
              diffResult.map((part, index) => {
                const lines = part.value.replace(/\n$/, '').split('\n');
                let bg = 'hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-700 dark:text-slate-300';
                let symbol = ' ';
                let badgeClass = 'text-slate-400';

                if (part.added) {
                  bg = 'bg-emerald-50/80 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200';
                  symbol = '+';
                  badgeClass = 'text-emerald-600 dark:text-emerald-400 font-bold';
                } else if (part.removed) {
                  bg = 'bg-rose-50/80 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200 line-through opacity-80';
                  symbol = '-';
                  badgeClass = 'text-rose-600 dark:text-rose-400 font-bold';
                }

                return (
                  <div key={index}>
                    {lines.map((line, lIdx) => (
                      <div
                        key={lIdx}
                        className={`flex items-start px-2 py-0.5 rounded ${bg} whitespace-pre-wrap break-all`}
                      >
                        <span className={`w-5 shrink-0 select-none ${badgeClass}`}>
                          {symbol}
                        </span>
                        <span className="flex-1">{line || ' '}</span>
                      </div>
                    ))}
                  </div>
                );
              })
            ) : (
              <div className="p-2 whitespace-pre-wrap break-words leading-loose">
                {diffResult.map((part, index) => {
                  let cls = 'text-slate-800 dark:text-slate-200';
                  if (part.added) {
                    cls = 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-900 dark:text-emerald-100 px-1 py-0.5 rounded font-medium';
                  } else if (part.removed) {
                    cls = 'bg-rose-100 dark:bg-rose-900/60 text-rose-900 dark:text-rose-100 px-1 py-0.5 rounded line-through opacity-75';
                  }
                  return (
                    <span key={index} className={cls}>
                      {part.value}
                    </span>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </ToolLayout>
  );
};
