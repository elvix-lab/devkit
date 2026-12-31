import React, { useState } from 'react';
import { ToolLayout } from '../../components/common/ToolLayout';
import { TOOLS_LIST } from '../registry';
import { useApp } from '../../context/AppContext';
import { copyTextToClipboard } from '../../utils/clipboard';
import { Copy } from 'lucide-react';

const toolMeta = TOOLS_LIST.find((t) => t.id === 'html-entity')!;

export const HtmlEntityTool: React.FC = () => {
  const { showToast, layoutMode, tr } = useApp();
  const [input, setInput] = useState(toolMeta.sampleInput || '');
  const [output, setOutput] = useState('');
  const [mode, setMode] = useState<'named' | 'decimal' | 'hex'>('named');

  const escapeHtml = (str: string, type: 'named' | 'decimal' | 'hex') => {
    if (type === 'named') {
      return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    } else if (type === 'decimal') {
      return Array.from(str)
        .map((char) => `&#${char.codePointAt(0)};`)
        .join('');
    } else {
      return Array.from(str)
        .map((char) => `&#x${char.codePointAt(0)?.toString(16)};`)
        .join('');
    }
  };

  const unescapeHtml = (str: string) => {
    const doc = new DOMParser().parseFromString(str, 'text/html');
    return doc.documentElement.textContent || '';
  };

  const handleEncode = () => {
    setOutput(escapeHtml(input, mode));
    showToast(tr('Escaped HTML entities', '已完成 HTML 实体转义', 'HTML エンティティをエスケープしました'));
  };

  const handleDecode = () => {
    setOutput(unescapeHtml(input));
    showToast(tr('Unescaped HTML entities', '已完成 HTML 实体反转义', 'HTML エンティティをアンエスケープしました'));
  };

  const handleCopy = async () => {
    if (!output) return;
    const ok = await copyTextToClipboard(output);
    if (ok) {
      showToast(tr('Copied to clipboard', '已复制到剪贴板', 'クリップボードにコピーしました'));
    } else {
      showToast(tr('Copy failed, please copy manually', '复制失败，请手动复制', 'コピーに失敗しました。手動でコピーしてください'), 'error');
    }
  };

  return (
    <ToolLayout
      tool={toolMeta}
      showLayoutToggle={true}
      onClear={() => {
        setInput('');
        setOutput('');
      }}
      onLoadSample={() => setInput(toolMeta.sampleInput || '')}
      statusBar={
        <div className="flex items-center gap-4 flex-wrap">
          <span>{tr('Input length:', '输入长度:', '入力長:')} {input.length}</span>
          <span>{tr('Output length:', '输出长度:', '出力長:')} {output.length}</span>
          <span>
            {tr('Mode:', '模式:', 'モード:')}{' '}
            {mode === 'named'
              ? tr('Named (&lt;)', '命名实体 (&lt;)', '名前付き (&lt;)')
              : mode === 'decimal'
              ? tr('Decimal (&#60;)', '十进制编号 (&#60;)', '10進数 (&#60;)')
              : tr('Hex (&#x3c;)', '十六进制编号 (&#x3c;)', '16進数 (&#x3c;)')}
          </span>
        </div>
      }
    >
      <div className="flex flex-col h-full gap-4">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center gap-2 flex-wrap text-xs">
            <span className="font-medium text-slate-500">{tr('Entity style:', '实体编码风格:', 'エンティティ形式:')}</span>
            <div className="inline-flex rounded-lg p-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <button
                onClick={() => setMode('named')}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  mode === 'named'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white font-medium shadow-xs'
                    : 'text-slate-500'
                }`}
              >
                {tr('Named (&amp;amp;)', '命名实体 (例如 &amp;amp;)', '名前付き (&amp;amp;)')}
              </button>
              <button
                onClick={() => setMode('decimal')}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  mode === 'decimal'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white font-medium shadow-xs'
                    : 'text-slate-500'
                }`}
              >
                {tr('Decimal (&amp;#38;)', '十进制 (例如 &amp;#38;)', '10進数 (&amp;#38;)')}
              </button>
              <button
                onClick={() => setMode('hex')}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  mode === 'hex'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white font-medium shadow-xs'
                    : 'text-slate-500'
                }`}
              >
                {tr('Hex (&amp;#x26;)', '十六进制 (例如 &amp;#x26;)', '16進数 (&amp;#x26;)')}
              </button>
            </div>

            <button
              onClick={handleEncode}
              className="px-3.5 py-1.5 font-semibold rounded-lg text-white"
              style={{ backgroundColor: 'var(--primary)' }}
            >
              {tr('Escape', '实体转义 (Escape)', 'エスケープ')}
            </button>
            <button
              onClick={handleDecode}
              className="px-3.5 py-1.5 font-semibold rounded-lg bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-100"
            >
              {tr('Unescape', '实体还原 (Unescape)', 'アンエスケープ')}
            </button>
          </div>
        </div>

        {/* Dual Panel */}
        <div
          className={`flex-1 grid gap-4 min-h-[440px] ${
            layoutMode === 'split' ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'
          }`}
        >
          <div className="flex flex-col bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-200">{tr('Input Text', '输入文本', '入力テキスト')}</span>
              <span className="text-slate-400 font-mono">{input.length} {tr('chars', '字符', '文字')}</span>
            </div>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={tr('Paste HTML markup or entity-encoded text...', '在此粘贴包含 HTML 标签或实体编码的字符串...', 'HTML タグまたはエンティティ文字列を貼り付け...')}
              className="flex-1 w-full p-4 font-mono text-xs leading-relaxed bg-transparent resize-none focus:outline-none text-slate-800 dark:text-slate-200"
              spellCheck={false}
            />
          </div>

          <div className="flex flex-col bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-200">{tr('Output', '输出结果', '出力結果')}</span>
              <button
                onClick={handleCopy}
                disabled={!output}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 transition-colors"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{tr('Copy', '复制', 'コピー')}</span>
              </button>
            </div>
            <textarea
              value={output}
              readOnly
              placeholder={tr('Escaped or unescaped result will appear here...', '转义或反转义的结果将显示在此...', '変換結果がここに表示されます...')}
              className="flex-1 w-full p-4 font-mono text-xs leading-relaxed bg-slate-50/40 dark:bg-slate-900/60 resize-none focus:outline-none text-slate-800 dark:text-slate-200 select-all"
              spellCheck={false}
            />
          </div>
        </div>
      </div>
    </ToolLayout>
  );
};
