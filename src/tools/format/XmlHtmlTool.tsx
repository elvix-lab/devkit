import React, { useState, useEffect } from 'react';
import { ToolLayout } from '../../components/common/ToolLayout';
import { TOOLS_LIST } from '../registry';
import { useApp } from '../../context/AppContext';
import { Copy, Download, Minimize2, Check, AlertCircle } from 'lucide-react';

const toolMeta = TOOLS_LIST.find((t) => t.id === 'xml-html-formatter')!;

export const XmlHtmlTool: React.FC = () => {
  const { showToast, layoutMode } = useApp();
  const [input, setInput] = useState(toolMeta.sampleInput || '');
  const [output, setOutput] = useState('');
  const [indent, setIndent] = useState<number>(2);
  const [syntaxError, setSyntaxError] = useState<string | null>(null);

  const formatXmlHtml = (source: string, spaces: number) => {
    if (!source.trim()) return '';

    let formatted = '';
    const reg = /(>)(<)(\/*)/g;
    let xml = source.replace(reg, '$1\r\n$2$3');
    let pad = 0;
    const indentStr = ' '.repeat(spaces);

    const lines = xml.split('\r\n');
    for (let i = 0; i < lines.length; i++) {
      let node = lines[i].trim();
      if (!node) continue;

      let indentLevel = 0;
      if (node.match(/.+<\/\w[^>]*>$/)) {
        indentLevel = 0;
      } else if (node.match(/^<\/\w/)) {
        if (pad !== 0) pad -= 1;
      } else if (node.match(/^<\w[^>]*[^\/]>.*$/)) {
        indentLevel = 1;
      } else {
        indentLevel = 0;
      }

      let padding = '';
      for (let j = 0; j < pad; j++) {
        padding += indentStr;
      }

      formatted += padding + node + '\r\n';
      pad += indentLevel;
    }

    return formatted.trim();
  };

  const validateMarkup = (text: string) => {
    if (!text.trim()) {
      setSyntaxError(null);
      return;
    }
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(text, 'text/xml');
      const parserError = doc.getElementsByTagName('parsererror');
      if (parserError.length > 0) {
        setSyntaxError(parserError[0].textContent || 'XML/HTML 标签结构未闭合或语法有误');
      } else {
        setSyntaxError(null);
      }
    } catch (e: any) {
      setSyntaxError(e.message);
    }
  };

  useEffect(() => {
    if (!input.trim()) {
      setOutput('');
      setSyntaxError(null);
      return;
    }
    setOutput(formatXmlHtml(input, indent));
    validateMarkup(input);
  }, [input, indent]);

  const handleMinify = () => {
    if (!input.trim()) return;
    const minified = input
      .replace(/<!--[\s\S]*?-->/g, '') // remove comments
      .replace(/>\s+</g, '><')
      .trim();
    setOutput(minified);
    showToast('已完成 XML/HTML 紧凑压缩');
  };

  const handleCopy = () => {
    if (!output) return;
    navigator.clipboard.writeText(output);
    showToast('已复制内容');
  };

  const handleDownload = () => {
    if (!output) return;
    const isXml = output.trim().startsWith('<?xml') || output.includes('<note>');
    const ext = isXml ? 'xml' : 'html';
    const blob = new Blob([output], { type: isXml ? 'application/xml' : 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `document-${Date.now()}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('文件下载已就绪');
  };

  return (
    <ToolLayout
      tool={toolMeta}
      showLayoutToggle={true}
      onClear={() => {
        setInput('');
        setOutput('');
        setSyntaxError(null);
      }}
      onLoadSample={() => setInput(toolMeta.sampleInput || '')}
      statusBar={
        <div className="flex items-center gap-4 flex-wrap">
          <span>输入大小: {input.length} 字符</span>
          <span>输出大小: {output.length} 字符</span>
          <span>缩进宽度: {indent} 字符</span>
          <span>状态: {syntaxError ? '⚠️ 存在语法提示' : '✅ 结构完好'}</span>
        </div>
      }
    >
      <div className="flex flex-col h-full gap-4">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center gap-2 flex-wrap text-xs">
            <span className="font-medium text-slate-500">缩进设置:</span>
            <div className="inline-flex rounded-lg p-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              {[2, 4].map((sz) => (
                <button
                  key={sz}
                  onClick={() => setIndent(sz)}
                  className={`px-2.5 py-1 rounded-md transition-colors ${
                    indent === sz
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white font-medium shadow-xs'
                      : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  {sz} 空格
                </button>
              ))}
            </div>

            <button
              onClick={handleMinify}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 font-medium rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors border border-slate-200/80 dark:border-slate-700"
            >
              <Minimize2 className="w-3.5 h-3.5" />
              <span>压缩 Minify (去注释与多余空白)</span>
            </button>
          </div>
        </div>

        {/* Warning if XML has parse error */}
        {syntaxError && (
          <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 text-amber-800 dark:text-amber-200 text-xs flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-500" />
            <div>
              <div className="font-semibold">XML/HTML 语法校验提示</div>
              <div className="font-mono text-[11px] mt-0.5 opacity-90">{syntaxError}</div>
            </div>
          </div>
        )}

        {/* Editor Dual Panel */}
        <div
          className={`flex-1 grid gap-4 min-h-[440px] ${
            layoutMode === 'split' ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'
          }`}
        >
          {/* Input */}
          <div className="flex flex-col min-h-[240px] sm:min-h-[280px] lg:min-h-0 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                输入 XML / HTML
              </span>
              <span className="text-slate-400 font-mono">{input.length} 字符</span>
            </div>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="在此粘贴未格式化的 XML / HTML 文本..."
              className="flex-1 w-full p-4 font-mono text-xs leading-relaxed bg-transparent resize-none focus:outline-none text-slate-800 dark:text-slate-200"
              spellCheck={false}
            />
          </div>

          {/* Output */}
          <div className="flex flex-col min-h-[240px] sm:min-h-[280px] lg:min-h-0 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                美化缩进结果
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={handleCopy}
                  disabled={!output}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 transition-colors"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>复制</span>
                </button>
                <button
                  onClick={handleDownload}
                  disabled={!output}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>下载</span>
                </button>
              </div>
            </div>
            <textarea
              value={output}
              readOnly
              placeholder="美化后的 XML / HTML 将在此呈现..."
              className="flex-1 w-full p-4 font-mono text-xs leading-relaxed bg-slate-50/40 dark:bg-slate-900/60 resize-none focus:outline-none text-slate-800 dark:text-slate-200 select-all"
              spellCheck={false}
            />
          </div>
        </div>
      </div>
    </ToolLayout>
  );
};
