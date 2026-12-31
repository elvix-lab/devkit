import React, { useState, useEffect } from 'react';
import { ToolLayout } from '../../components/common/ToolLayout';
import { TOOLS_LIST } from '../registry';
import { useApp } from '../../context/AppContext';
import { copyTextToClipboard } from '../../utils/clipboard';
import { format as formatSql } from 'sql-formatter';
import { Copy, Download, Minimize2, Check, Sparkles } from 'lucide-react';

const toolMeta = TOOLS_LIST.find((t) => t.id === 'sql-formatter')!;

export const SqlTool: React.FC = () => {
  const { showToast, layoutMode, tr } = useApp();
  const [input, setInput] = useState(toolMeta.sampleInput || '');
  const [output, setOutput] = useState('');
  const [dialect, setDialect] = useState<any>('sql');
  const [keywordCase, setKeywordCase] = useState<'upper' | 'lower' | 'preserve'>('upper');
  const [tabWidth, setTabWidth] = useState<number>(2);

  const handleFormat = () => {
    if (!input.trim()) {
      setOutput('');
      return;
    }
    try {
      const res = formatSql(input, {
        language: dialect,
        keywordCase: keywordCase,
        tabWidth: tabWidth,
      });
      setOutput(res);
    } catch (err: any) {
      setOutput(`-- ${tr('SQL parse error', 'SQL 解析异常', 'SQL 解析エラー')}: ${err.message}\n\n${input}`);
    }
  };

  useEffect(() => {
    handleFormat();
  }, [input, dialect, keywordCase, tabWidth]);

  const handleMinify = () => {
    if (!input.trim()) return;
    const minified = input
      .replace(/\s+/g, ' ')
      .replace(/\s*([,()=<>+*-])\s*/g, '$1')
      .trim();
    setOutput(minified);
    showToast(tr('Minified to single line', '已压缩为单行紧凑 SQL', '1行に圧縮しました'));
  };

  const handleCopy = async () => {
    if (!output) return;
    const ok = await copyTextToClipboard(output);
    showToast(
      ok
        ? tr('SQL copied', '已复制 SQL 语句', 'SQL をコピーしました')
        : tr('Copy failed. Check clipboard permissions.', '复制失败，请检查剪贴板权限', 'コピーに失敗しました'),
      ok ? 'success' : 'error'
    );
  };

  const handleDownload = () => {
    if (!output) return;
    const blob = new Blob([output], { type: 'text/sql;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `query-${Date.now()}.sql`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(tr('SQL file downloaded', 'SQL 文件已就绪', 'SQL ファイルを保存しました'));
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
          <span>{tr(`Input: ${input.length} chars`, `原始字符: ${input.length}`, `入力: ${input.length} 文字`)}</span>
          <span>{tr(`Output: ${output.length} chars`, `美化后字符: ${output.length}`, `出力: ${output.length} 文字`)}</span>
          <span>{tr(`Dialect: ${dialect.toUpperCase()}`, `方言: ${dialect.toUpperCase()}`, `方言: ${dialect.toUpperCase()}`)}</span>
          <span>
            {tr('Keywords:', '关键字风格:', 'キーワード:')}{' '}
            {keywordCase === 'upper'
              ? tr('UPPER', '全部大写', '大文字')
              : keywordCase === 'lower'
              ? tr('lower', '全部小写', '小文字')
              : tr('Preserve', '保持原样', '維持')}
          </span>
        </div>
      }
    >
      <div className="flex flex-col flex-1 min-h-0 gap-3">
        {/* Sub-toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 p-2.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/90 dark:border-slate-800/90 shadow-2xs shrink-0">
          <div className="flex items-center gap-2.5 flex-wrap text-xs">
            <span className="font-medium text-slate-500">{tr('Dialect:', 'SQL 方言:', 'SQL 方言:')}</span>
            <select
              value={dialect}
              onChange={(e) => setDialect(e.target.value)}
              className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-[var(--primary)] text-xs"
            >
              <option value="sql">{tr('Standard SQL', 'Standard SQL (标准)', 'Standard SQL')}</option>
              <option value="mysql">MySQL</option>
              <option value="postgresql">PostgreSQL</option>
              <option value="sqlite">SQLite</option>
              <option value="tsql">Transact-SQL (SQL Server)</option>
              <option value="mariadb">MariaDB</option>
            </select>

            <span className="font-medium text-slate-500 ml-2">{tr('Keyword case:', '关键字大小写:', 'キーワード:')}</span>
            <div className="inline-flex rounded-lg p-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs">
              {(['upper', 'lower', 'preserve'] as const).map((k) => (
                <button
                  key={k}
                  onClick={() => setKeywordCase(k)}
                  className={`px-2 py-0.5 rounded-md transition-colors text-xs ${
                    keywordCase === k
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white font-medium shadow-xs'
                      : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  {k === 'upper'
                    ? tr('UPPER', 'UPPER (大写)', '大文字')
                    : k === 'lower'
                    ? tr('lower', 'lower (小写)', '小文字')
                    : tr('Preserve', '原样', '維持')}
                </button>
              ))}
            </div>

            <button
              onClick={handleMinify}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 font-medium rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors border border-slate-200/80 dark:border-slate-700 text-xs"
            >
              <Minimize2 className="w-3 h-3" />
              <span>{tr('Minify', '单行压缩', '1行圧縮')}</span>
            </button>
          </div>
        </div>

        {/* Editor Dual Panel */}
        <div
          className={`flex-1 min-h-[360px] grid gap-3 ${
            layoutMode === 'split' ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'
          }`}
        >
          {/* Input */}
          <div className="flex flex-col flex-1 min-h-[240px] sm:min-h-[280px] lg:min-h-0 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/90 dark:border-slate-800/90 shadow-2xs overflow-hidden">
            <div className="flex items-center justify-between px-3.5 py-2 border-b border-slate-200/90 dark:border-slate-800/90 bg-slate-50/70 dark:bg-slate-800/40 text-xs shrink-0">
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                {tr('Input SQL', '原始 SQL 语句', '入力 SQL')}
              </span>
              <span className="text-slate-400 font-mono">{tr(`${input.length} chars`, `${input.length} 字符`, `${input.length} 文字`)}</span>
            </div>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={tr('Paste raw or compact SQL here...', '在此粘贴混乱或紧凑的 SQL 查询代码...', 'SQL クエリを貼り付け...')}
              className="flex-1 w-full p-3.5 font-mono text-xs leading-relaxed bg-transparent resize-none focus:outline-none text-slate-800 dark:text-slate-200"
              spellCheck={false}
            />
          </div>

          {/* Output */}
          <div className="flex flex-col flex-1 min-h-[240px] sm:min-h-[280px] lg:min-h-0 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/90 dark:border-slate-800/90 shadow-2xs overflow-hidden">
            <div className="flex items-center justify-between px-3.5 py-2 border-b border-slate-200/90 dark:border-slate-800/90 bg-slate-50/70 dark:bg-slate-800/40 text-xs shrink-0">
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                {tr('Formatted SQL', '美化格式化 SQL', '整形 SQL')}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={handleCopy}
                  disabled={!output}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 transition-colors"
                >
                  <Copy className="w-3 h-3" />
                  <span>{tr('Copy', '复制', 'コピー')}</span>
                </button>
                <button
                  onClick={handleDownload}
                  disabled={!output}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 transition-colors"
                >
                  <Download className="w-3 h-3" />
                  <span>{tr('Download', '下载', '保存')}</span>
                </button>
              </div>
            </div>
            <textarea
              value={output}
              readOnly
              placeholder={tr('Formatted SQL will appear here...', '格式化 SQL 结果将在此实时呈现...', '整形結果がここに表示されます...')}
              className="flex-1 w-full p-3.5 font-mono text-xs leading-relaxed bg-slate-50/40 dark:bg-slate-900/60 resize-none focus:outline-none text-slate-800 dark:text-slate-200 select-all"
              spellCheck={false}
            />
          </div>
        </div>
      </div>
    </ToolLayout>
  );
};
