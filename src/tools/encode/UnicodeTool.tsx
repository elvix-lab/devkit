import React, { useState } from 'react';
import { ToolLayout } from '../../components/common/ToolLayout';
import { TOOLS_LIST } from '../registry';
import { useApp } from '../../context/AppContext';
import { copyTextToClipboard } from '../../utils/clipboard';
import { Copy, Table } from 'lucide-react';

const toolMeta = TOOLS_LIST.find((t) => t.id === 'unicode-ascii')!;

export const UnicodeTool: React.FC = () => {
  const { showToast, tr } = useApp();
  const [input, setInput] = useState(toolMeta.sampleInput || '');
  const [output, setOutput] = useState('');

  const toUnicodeEscape = (str: string) => {
    return Array.from(str)
      .map((char) => {
        const code = char.codePointAt(0) ?? 0;
        if (code <= 127) return char;
        if (code <= 0xffff) {
          return '\\u' + code.toString(16).padStart(4, '0');
        }
        // Encode supplementary plane characters (e.g. Emoji) as UTF-16 surrogate pairs
        const high = char.charCodeAt(0).toString(16).padStart(4, '0');
        const low = char.charCodeAt(1).toString(16).padStart(4, '0');
        return `\\u${high}\\u${low}`;
      })
      .join('');
  };

  const fromUnicodeEscape = (str: string) => {
    try {
      return str
        .replace(/\\u\{([0-9a-fA-F]{1,6})\}/g, (_, hex) => {
          const cp = parseInt(hex, 16);
          return cp <= 0x10ffff ? String.fromCodePoint(cp) : _;
        })
        .replace(/\\u([0-9a-fA-F]{4})/g, (_, hex) => {
          return String.fromCharCode(parseInt(hex, 16));
        });
    } catch {
      return str;
    }
  };

  const handleToUnicode = () => {
    setOutput(toUnicodeEscape(input));
    showToast(tr('Converted to \\uXXXX escapes', '已转为 \\uXXXX 形式', '\\uXXXX 形式に変換しました'));
  };

  const handleFromUnicode = () => {
    setOutput(fromUnicodeEscape(input));
    showToast(tr('Converted back to plain text', '已还原为普通文本', '通常テキストに復元しました'));
  };

  // Build character table (iterate full code points before slicing to avoid splitting emojis)
  const codePoints = Array.from(input);
  const charDetails = codePoints.slice(0, 50).map((char, index) => {
    const codePoint = char.codePointAt(0) || 0;
    const hex = codePoint.toString(16).toUpperCase().padStart(4, '0');
    const bin = codePoint.toString(2).padStart(8, '0');
    const utf8Bytes = Array.from(new TextEncoder().encode(char))
      .map((b) => b.toString(16).toUpperCase().padStart(2, '0'))
      .join(' ');

    return {
      index,
      char:
        char === ' '
          ? tr('␣ [Space]', '␣ [空格]', '␣ [空白]')
          : char === '\n'
          ? tr('↵ [LF]', '↵ [换行]', '↵ [改行]')
          : char,
      decimal: codePoint,
      hex: `0x${hex} (U+${hex})`,
      binary: bin,
      utf8: utf8Bytes,
    };
  });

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
      onClear={() => {
        setInput('');
        setOutput('');
      }}
      onLoadSample={() => setInput(toolMeta.sampleInput || '')}
      statusBar={
        <div className="flex items-center gap-4 flex-wrap">
          <span>{tr('Code points:', '文本字符数 (码点):', 'コードポイント数:')} {codePoints.length}</span>
          <span>{tr(`Showing first ${charDetails.length} characters`, `检测到前 ${charDetails.length} 个字符的码表映射`, `先頭 ${charDetails.length} 文字を表示`)}</span>
        </div>
      }
    >
      <div className="flex flex-col h-full gap-4">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center gap-2 text-xs flex-wrap">
            <button
              onClick={handleToUnicode}
              className="px-3.5 py-1.5 font-semibold rounded-lg text-white"
              style={{ backgroundColor: 'var(--primary)' }}
            >
              {tr('To Unicode (\\uXXXX)', '转为 Unicode (\\uXXXX)', 'Unicode へ変換 (\\uXXXX)')}
            </button>
            <button
              onClick={handleFromUnicode}
              className="px-3.5 py-1.5 font-semibold rounded-lg bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-100"
            >
              {tr('Unicode (\\uXXXX) to Text', 'Unicode (\\uXXXX) 转明文', 'Unicode (\\uXXXX) を復元')}
            </button>
          </div>
        </div>

        {/* Input & Output */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="flex flex-col bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs font-semibold text-slate-700 dark:text-slate-200">
              {tr('Input Text', '输入文本', '入力テキスト')}
            </div>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={tr('Enter Unicode characters, symbols, or \\u4f60 escapes...', '输入中文字符、特殊符号或 \\u4f60 格式字符串...', '文字、記号、または \\u4f60 形式の文字列を入力...')}
              className="w-full h-32 p-3 font-mono text-xs leading-relaxed bg-transparent resize-none focus:outline-none text-slate-800 dark:text-slate-200"
              spellCheck={false}
            />
          </div>

          <div className="flex flex-col bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-200">{tr('Output', '转换结果', '変換結果')}</span>
              <button
                onClick={handleCopy}
                disabled={!output}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{tr('Copy', '复制', 'コピー')}</span>
              </button>
            </div>
            <textarea
              value={output}
              readOnly
              placeholder={tr('Result...', '转换结果...', '変換結果...')}
              className="w-full h-32 p-3 font-mono text-xs leading-relaxed bg-slate-50/40 dark:bg-slate-900/60 resize-none focus:outline-none text-slate-800 dark:text-slate-200 select-all"
              spellCheck={false}
            />
          </div>
        </div>

        {/* Character Code Inspection Table */}
        {charDetails.length > 0 && (
          <div className="flex-1 min-h-[240px] flex flex-col bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs font-semibold text-slate-700 dark:text-slate-200 shrink-0">
              <Table className="w-4 h-4 text-[var(--primary)]" />
              <span>{tr('Character Code Table (Unicode / ASCII / Decimal / Hex / Binary / UTF-8)', '字符编码对照表 (Unicode / ASCII / 十进制 / 十六进制 / 二进制 / UTF-8)', '文字コード一覧 (Unicode / ASCII / 10進数 / 16進数 / 2進数 / UTF-8)')}</span>
            </div>
            <div className="flex-1 min-h-0 overflow-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="sticky top-0 bg-slate-100 dark:bg-slate-850 shadow-2xs z-10">
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 font-medium">
                    <th className="p-2.5 w-12 text-center">#</th>
                    <th className="p-2.5">{tr('Char', '字符', '文字')}</th>
                    <th className="p-2.5 font-mono">{tr('Decimal', '十进制 (Decimal)', '10進数')}</th>
                    <th className="p-2.5 font-mono">{tr('Hex / Unicode', '十六进制 (Hex / Unicode)', '16進数 / Unicode')}</th>
                    <th className="p-2.5 font-mono">{tr('UTF-8 Bytes', 'UTF-8 字节', 'UTF-8 バイト')}</th>
                    <th className="p-2.5 font-mono">{tr('Binary', '二进制 (Binary)', '2進数')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-mono">
                  {charDetails.map((item) => (
                    <tr key={item.index} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                      <td className="p-2 text-center text-slate-400">{item.index + 1}</td>
                      <td className="p-2 font-bold text-slate-900 dark:text-white">{item.char}</td>
                      <td className="p-2 text-slate-600 dark:text-slate-300">{item.decimal}</td>
                      <td className="p-2 text-[var(--primary)]">{item.hex}</td>
                      <td className="p-2 text-purple-600 dark:text-purple-400">{item.utf8}</td>
                      <td className="p-2 text-slate-400">{item.binary}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
};
