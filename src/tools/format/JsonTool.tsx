import React, { useState, useEffect } from 'react';
import { ToolLayout } from '../../components/common/ToolLayout';
import { TOOLS_LIST } from '../registry';
import { useApp } from '../../context/AppContext';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { formatBytes } from '../../utils/format';
import { copyTextToClipboard } from '../../utils/clipboard';
import { JsonTreeView } from '../../components/common/JsonTreeView';
import {
  Copy,
  Download,
  Minimize2,
  Check,
  AlertCircle,
  Search,
  ArrowDownUp,
  FileCode2,
  Network,
  Code2,
} from 'lucide-react';

const toolMeta = TOOLS_LIST.find((t) => t.id === 'json-formatter')!;

export const JsonTool: React.FC = () => {
  const { showToast, layoutMode } = useApp();
  const [input, setInput] = useState(toolMeta.sampleInput || '');
  const [output, setOutput] = useState('');
  const [parsedObj, setParsedObj] = useState<any>(null);
  const [viewMode, setViewMode] = useState<'tree' | 'raw'>('tree');
  const [error, setError] = useState<string | null>(null);
  const [errorPos, setErrorPos] = useState<{ line?: number; column?: number } | null>(null);
  const [indentSize, setIndentSize] = useState<number>(2);
  const [jsonPath, setJsonPath] = useState('');
  const [stats, setStats] = useState<{
    keys: number;
    depth: number;
    sizeBytes: number;
    lines: number;
  }>({ keys: 0, depth: 0, sizeBytes: 0, lines: 0 });

  const calculateStats = (obj: any, currentDepth = 1): { keys: number; maxDepth: number } => {
    let keys = 0;
    let maxDepth = currentDepth;

    if (obj && typeof obj === 'object') {
      const entries = Object.entries(obj);
      keys += entries.length;
      for (const [, val] of entries) {
        if (val && typeof val === 'object') {
          const sub = calculateStats(val, currentDepth + 1);
          keys += sub.keys;
          if (sub.maxDepth > maxDepth) maxDepth = sub.maxDepth;
        }
      }
    }
    return { keys, maxDepth };
  };

  const handleFormat = (indent = indentSize) => {
    if (!input.trim()) {
      setOutput('');
      setParsedObj(null);
      setError(null);
      setErrorPos(null);
      return;
    }

    try {
      let parsed = JSON.parse(input);

      // JSONPath / simple dot-path query if supplied
      if (jsonPath.trim()) {
        const cleanPath = jsonPath.trim().replace(/^\$\.?/, '');
        if (cleanPath) {
          const parts = cleanPath.split('.');
          let current = parsed;
          for (const part of parts) {
            if (current && typeof current === 'object' && part in current) {
              current = current[part];
            } else {
              throw new Error(`路径 '${jsonPath}' 未匹配到数据`);
            }
          }
          parsed = current;
        }
      }

      const formatted = JSON.stringify(parsed, null, indent);
      setOutput(formatted);
      setParsedObj(parsed);
      setError(null);
      setErrorPos(null);

      const computedStats = calculateStats(parsed);
      const encoder = new TextEncoder();
      setStats({
        keys: computedStats.keys,
        depth: computedStats.maxDepth,
        sizeBytes: encoder.encode(formatted).length,
        lines: formatted.split('\n').length,
      });
    } catch (err: any) {
      setError(err.message || '无效的 JSON 数据');
      setParsedObj(null);
      // Try extract line / col from message
      const match = /line (\d+) column (\d+)/i.exec(err.message);
      if (match) {
        setErrorPos({ line: parseInt(match[1], 10), column: parseInt(match[2], 10) });
      } else {
        setErrorPos(null);
      }
    }
  };

  useEffect(() => {
    handleFormat(indentSize);
  }, [input, indentSize, jsonPath]);

  const handleMinify = () => {
    try {
      const parsed = JSON.parse(input);
      const minified = JSON.stringify(parsed);
      setOutput(minified);
      setParsedObj(parsed);
      setError(null);
      setErrorPos(null);
      const computedStats = calculateStats(parsed);
      setStats({
        keys: computedStats.keys,
        depth: computedStats.maxDepth,
        sizeBytes: new TextEncoder().encode(minified).length,
        lines: 1,
      });
      showToast('已完成 JSON 紧凑压缩');
    } catch (err: any) {
      setError(err.message);
      showToast('JSON 格式错误，无法压缩', 'error');
    }
  };

  const handleEscape = () => {
    try {
      const escaped = JSON.stringify(input);
      setOutput(escaped);
      setError(null);
      showToast('已转义为字符串字面量');
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleUnescape = () => {
    try {
      const trimmed = input.trim();
      if (!trimmed) return;
      let result = trimmed;
      if (trimmed.startsWith('"') && trimmed.endsWith('"')) {
        result = JSON.parse(trimmed);
      } else {
        result = trimmed
          .replace(/\\n/g, '\n')
          .replace(/\\r/g, '\r')
          .replace(/\\t/g, '\t')
          .replace(/\\"/g, '"')
          .replace(/\\\//g, '/')
          .replace(/\\\\/g, '\\');
      }
      setInput(result);
      showToast('已完成去转义');
    } catch {
      showToast('去转义失败，请检查输入格式', 'warning');
    }
  };

  const handleSortKeys = () => {
    try {
      const sortObject = (obj: any): any => {
        if (Array.isArray(obj)) return obj.map(sortObject);
        if (obj !== null && typeof obj === 'object') {
          return Object.keys(obj)
            .sort()
            .reduce((acc: any, key) => {
              acc[key] = sortObject(obj[key]);
              return acc;
            }, {});
        }
        return obj;
      };
      const parsed = JSON.parse(input);
      const sorted = sortObject(parsed);
      const res = JSON.stringify(sorted, null, indentSize);
      setOutput(res);
      setInput(res);
      showToast('已对 JSON 键名升序排序');
    } catch (err: any) {
      setError(err.message);
      showToast('排序失败，非有效 JSON', 'error');
    }
  };

  const handleCopy = async () => {
    if (!output) return;
    const ok = await copyTextToClipboard(output);
    if (ok) {
      showToast('已复制到剪贴板');
    }
  };

  const handleDownload = () => {
    if (!output) return;
    const blob = new Blob([output], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `formatted-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('JSON 文件下载就绪');
  };

  return (
    <ToolLayout
      tool={toolMeta}
      showLayoutToggle={true}
      onClear={() => {
        setInput('');
        setOutput('');
        setError(null);
        setJsonPath('');
      }}
      onLoadSample={() => setInput(toolMeta.sampleInput || '')}
      statusBar={
        <div className="flex items-center gap-4 flex-wrap">
          <span>输入字符: {input.length}</span>
          <span>输出字符: {output.length}</span>
          <span>行数: {stats.lines}</span>
          <span>键数: {stats.keys}</span>
          <span>层级深度: {stats.depth}</span>
          <span>体积: {formatBytes(stats.sizeBytes)}</span>
        </div>
      }
    >
      <div className="flex flex-col flex-1 min-h-0 gap-3">
        {/* Sub-toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 p-2.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/90 dark:border-slate-800/90 shadow-2xs shrink-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-medium text-slate-500">缩进格式:</span>
            <div className="inline-flex rounded-lg p-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs">
              {[2, 4].map((size) => (
                <button
                  key={size}
                  onClick={() => setIndentSize(size)}
                  className={`px-2 py-0.5 rounded-md transition-colors text-xs ${
                    indentSize === size
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white font-semibold shadow-xs'
                      : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  {size} 空格
                </button>
              ))}
            </div>

            <Button
              variant="secondary"
              size="xs"
              onClick={handleMinify}
              leftIcon={<Minimize2 className="w-3 h-3 shrink-0" />}
              className="whitespace-nowrap shrink-0"
            >
              压缩 Minify
            </Button>

            <Button
              variant="secondary"
              size="xs"
              onClick={handleSortKeys}
              leftIcon={<ArrowDownUp className="w-3 h-3 shrink-0" />}
              className="whitespace-nowrap shrink-0"
            >
              Key 升序排序
            </Button>

            <Button
              variant="secondary"
              size="xs"
              onClick={handleEscape}
              className="whitespace-nowrap shrink-0"
            >
              转义字符串
            </Button>

            <Button
              variant="secondary"
              size="xs"
              onClick={handleUnescape}
              className="whitespace-nowrap shrink-0"
            >
              去转义
            </Button>
          </div>

          {/* Dot path query filter */}
          <div className="flex items-center gap-2 max-w-xs w-full">
            <div className="relative w-full">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={jsonPath}
                onChange={(e) => setJsonPath(e.target.value)}
                placeholder="键路径提取 (例如 data.user)"
                className="w-full pl-8 pr-2.5 py-1 text-xs rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-1 focus:ring-cyan-500 font-mono text-slate-800 dark:text-slate-200 placeholder-slate-400"
              />
            </div>
          </div>
        </div>

        {/* Error Alert Box */}
        {error && (
          <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 text-xs flex items-start gap-2.5 shrink-0">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
            <div>
              <div className="font-semibold">JSON 解析语法错误</div>
              <div className="font-mono mt-0.5">{error}</div>
              {errorPos && (
                <div className="text-[11px] text-rose-500 mt-1">
                  定位位置：第 {errorPos.line} 行，第 {errorPos.column} 列
                </div>
              )}
            </div>
          </div>
        )}

        {/* Editor Dual Panel (Split vs Vertical) */}
        <div
          className={`flex-1 min-h-[360px] grid gap-3 ${
            layoutMode === 'split' ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'
          }`}
        >
          {/* Input Panel */}
          <div className="flex flex-col flex-1 min-h-[240px] sm:min-h-[280px] lg:min-h-0 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/90 dark:border-slate-800/90 shadow-2xs overflow-hidden">
            <div className="flex items-center justify-between px-3.5 py-2 border-b border-slate-200/90 dark:border-slate-800/90 bg-slate-50/70 dark:bg-slate-800/40 text-xs shrink-0">
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                输入 JSON 数据
              </span>
              <span className="text-slate-400 font-mono">{input.length} 字符</span>
            </div>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="在此粘贴原始 JSON 文本或 JavaScript 对象字面量..."
              className="flex-1 w-full p-3.5 font-mono text-xs leading-relaxed bg-transparent resize-none focus:outline-none text-slate-800 dark:text-slate-200"
              spellCheck={false}
            />
          </div>

          {/* Output Panel */}
          <div className="flex flex-col flex-1 min-h-[240px] sm:min-h-[280px] lg:min-h-0 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/90 dark:border-slate-800/90 shadow-2xs overflow-hidden">
            <div className="flex items-center justify-between px-3 sm:px-3.5 py-2 border-b border-slate-200/90 dark:border-slate-800/90 bg-slate-50/70 dark:bg-slate-800/40 text-xs flex-wrap gap-2 shrink-0">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  格式化输出
                </span>

                {/* View Mode Toggle Switch */}
                <div className="inline-flex rounded-lg p-0.5 bg-slate-200/80 dark:bg-slate-800 border border-slate-300/60 dark:border-slate-700 text-xs">
                  <button
                    onClick={() => setViewMode('tree')}
                    className={`px-2 py-0.5 rounded-md flex items-center gap-1 whitespace-nowrap shrink-0 transition-[transform,background-color,border-color,color,box-shadow,opacity] ${
                      viewMode === 'tree'
                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white font-medium shadow-xs'
                        : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    <Network className="w-3 h-3 shrink-0" style={{ color: 'var(--primary)' }} />
                    <span className="whitespace-nowrap shrink-0">折叠树形</span>
                  </button>
                  <button
                    onClick={() => setViewMode('raw')}
                    className={`px-2 py-0.5 rounded-md flex items-center gap-1 whitespace-nowrap shrink-0 transition-[transform,background-color,border-color,color,box-shadow,opacity] ${
                      viewMode === 'raw'
                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white font-medium shadow-xs'
                        : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    <Code2 className="w-3 h-3 text-sky-500 shrink-0" />
                    <span className="whitespace-nowrap shrink-0">代码文本</span>
                  </button>
                </div>

                {!error && output && (
                  <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                    <Check className="w-3 h-3" /> 有效
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <Button
                  variant="ghost"
                  size="xs"
                  onClick={handleCopy}
                  disabled={!output}
                  title="复制结果"
                  leftIcon={<Copy className="w-3.5 h-3.5" />}
                >
                  复制
                </Button>
                <Button
                  variant="ghost"
                  size="xs"
                  onClick={handleDownload}
                  disabled={!output}
                  title="保存为 .json 文件"
                  leftIcon={<Download className="w-3.5 h-3.5" />}
                >
                  下载
                </Button>
              </div>
            </div>

            {/* Display either Tree View with guide lines or raw textarea */}
            {viewMode === 'tree' && !error && parsedObj !== null ? (
              <div className="flex-1 min-h-0 overflow-hidden p-2 bg-slate-50/20 dark:bg-slate-900/30">
                <JsonTreeView
                  data={parsedObj}
                  onCopyPath={(path) => {
                    setJsonPath(path);
                    showToast(`已提取并填入键路径: ${path}`);
                  }}
                />
              </div>
            ) : (
              <textarea
                value={output}
                readOnly
                placeholder="格式化结果将在此实时呈现..."
                className="flex-1 w-full p-4 font-mono text-xs leading-relaxed bg-slate-50/40 dark:bg-slate-900/60 resize-none focus:outline-none text-slate-800 dark:text-slate-200 select-all"
                spellCheck={false}
              />
            )}
          </div>
        </div>
      </div>
    </ToolLayout>
  );
};
