import React, { useState } from 'react';
import { ToolLayout } from '../../components/common/ToolLayout';
import { TOOLS_LIST } from '../registry';
import { useApp } from '../../context/AppContext';
import { Copy, Table } from 'lucide-react';

const toolMeta = TOOLS_LIST.find((t) => t.id === 'unicode-ascii')!;

export const UnicodeTool: React.FC = () => {
  const { showToast } = useApp();
  const [input, setInput] = useState(toolMeta.sampleInput || '');
  const [output, setOutput] = useState('');

  const toUnicodeEscape = (str: string) => {
    return str
      .split('')
      .map((char) => {
        const code = char.charCodeAt(0);
        if (code > 127) {
          return '\\u' + code.toString(16).padStart(4, '0');
        }
        return char;
      })
      .join('');
  };

  const fromUnicodeEscape = (str: string) => {
    try {
      return str.replace(/\\u([0-9a-fA-F]{4})/g, (_, hex) => {
        return String.fromCharCode(parseInt(hex, 16));
      });
    } catch {
      return str;
    }
  };

  const handleToUnicode = () => {
    setOutput(toUnicodeEscape(input));
    showToast('已转为 \\uXXXX 形式');
  };

  const handleFromUnicode = () => {
    setOutput(fromUnicodeEscape(input));
    showToast('已还原为普通文本');
  };

  // Build character table
  const charDetails = Array.from(input.slice(0, 50)).map((char, index) => {
    const codePoint = char.codePointAt(0) || 0;
    const hex = codePoint.toString(16).toUpperCase().padStart(4, '0');
    const bin = codePoint.toString(2).padStart(8, '0');
    const utf8Bytes = Array.from(new TextEncoder().encode(char))
      .map((b) => b.toString(16).toUpperCase().padStart(2, '0'))
      .join(' ');

    return {
      index,
      char: char === ' ' ? '␣ [空格]' : char === '\n' ? '↵ [换行]' : char,
      decimal: codePoint,
      hex: `0x${hex} (U+${hex})`,
      binary: bin,
      utf8: utf8Bytes,
    };
  });

  const handleCopy = () => {
    if (!output) return;
    navigator.clipboard.writeText(output);
    showToast('已复制到剪贴板');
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
          <span>文本字符数: {input.length}</span>
          <span>检测到前 50 个字符的码表映射</span>
        </div>
      }
    >
      <div className="flex flex-col h-full gap-4">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center gap-2 text-xs">
            <button
              onClick={handleToUnicode}
              className="px-3.5 py-1.5 font-semibold rounded-lg text-white"
              style={{ backgroundColor: 'var(--primary)' }}
            >
              转为 Unicode (\\uXXXX)
            </button>
            <button
              onClick={handleFromUnicode}
              className="px-3.5 py-1.5 font-semibold rounded-lg bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-100"
            >
              Unicode (\\uXXXX) 转明文
            </button>
          </div>
        </div>

        {/* Input & Output */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="flex flex-col bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs font-semibold text-slate-700 dark:text-slate-200">
              输入文本
            </div>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="输入中文字符、特殊符号或 \\u4f60 格式字符串..."
              className="w-full h-32 p-3 font-mono text-xs leading-relaxed bg-transparent resize-none focus:outline-none text-slate-800 dark:text-slate-200"
              spellCheck={false}
            />
          </div>

          <div className="flex flex-col bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-200">转换结果</span>
              <button
                onClick={handleCopy}
                disabled={!output}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>复制</span>
              </button>
            </div>
            <textarea
              value={output}
              readOnly
              placeholder="转换结果..."
              className="w-full h-32 p-3 font-mono text-xs leading-relaxed bg-slate-50/40 dark:bg-slate-900/60 resize-none focus:outline-none text-slate-800 dark:text-slate-200 select-all"
              spellCheck={false}
            />
          </div>
        </div>

        {/* Character Code Inspection Table */}
        {charDetails.length > 0 && (
          <div className="flex-1 min-h-[240px] flex flex-col bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs font-semibold text-slate-700 dark:text-slate-200 shrink-0">
              <Table className="w-4 h-4 text-emerald-500" />
              <span>字符编码对照表 (Unicode / ASCII / 十进制 / 十六进制 / 二进制 / UTF-8)</span>
            </div>
            <div className="flex-1 min-h-0 overflow-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="sticky top-0 bg-slate-100 dark:bg-slate-850 shadow-2xs z-10">
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 font-medium">
                    <th className="p-2.5 w-12 text-center">#</th>
                    <th className="p-2.5">字符</th>
                    <th className="p-2.5 font-mono">十进制 (Decimal)</th>
                    <th className="p-2.5 font-mono">十六进制 (Hex / Unicode)</th>
                    <th className="p-2.5 font-mono">UTF-8 字节</th>
                    <th className="p-2.5 font-mono">二进制 (Binary)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-mono">
                  {charDetails.map((item) => (
                    <tr key={item.index} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                      <td className="p-2 text-center text-slate-400">{item.index + 1}</td>
                      <td className="p-2 font-bold text-slate-900 dark:text-white">{item.char}</td>
                      <td className="p-2 text-slate-600 dark:text-slate-300">{item.decimal}</td>
                      <td className="p-2 text-emerald-600 dark:text-emerald-400">{item.hex}</td>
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
