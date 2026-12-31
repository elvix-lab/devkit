import React, { useState, useEffect } from 'react';
import { ToolLayout } from '../../components/common/ToolLayout';
import { TOOLS_LIST } from '../registry';
import { useApp } from '../../context/AppContext';
import { copyTextToClipboard } from '../../utils/clipboard';
import { Copy, Download, Minimize2, Check, AlertCircle } from 'lucide-react';

const toolMeta = TOOLS_LIST.find((t) => t.id === 'xml-html-formatter')!;

export const XmlHtmlTool: React.FC = () => {
  const { showToast, layoutMode, tr } = useApp();
  const [input, setInput] = useState(toolMeta.sampleInput || '');
  const [output, setOutput] = useState('');
  const [indent, setIndent] = useState<number>(2);
  const [syntaxError, setSyntaxError] = useState<string | null>(null);

  const VOID_HTML_TAGS = new Set([
    'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input',
    'link', 'meta', 'param', 'source', 'track', 'wbr',
  ]);

  const formatXmlHtml = (source: string, spaces: number) => {
    if (!source.trim()) return '';

    const indentStr = ' '.repeat(spaces);
    const tokens =
      source.match(
        /<!--[\s\S]*?-->|<!\[CDATA\[[\s\S]*?\]\]>|<\?[\s\S]*?\?>|<![^>]*>|<\/?[a-zA-Z][^>]*>|[^<]+/g
      ) || [];

    const lines: string[] = [];
    let pad = 0;

    for (let i = 0; i < tokens.length; i++) {
      const raw = tokens[i];
      const token = raw.trim();
      if (!token) continue;

      // Comments, CDATA, XML declarations, DOCTYPE
      if (
        token.startsWith('<!--') ||
        token.startsWith('<![CDATA[') ||
        token.startsWith('<?') ||
        token.startsWith('<!')
      ) {
        lines.push(`${indentStr.repeat(pad)}${token}`);
        continue;
      }

      // Closing tag
      if (token.startsWith('</')) {
        pad = Math.max(0, pad - 1);
        lines.push(`${indentStr.repeat(pad)}${token}`);
        continue;
      }

      // Opening / self-closing / void tag
      if (token.startsWith('<')) {
        const tagNameMatch = token.match(/^<([a-zA-Z][\w:-]*)/);
        const tagName = tagNameMatch ? tagNameMatch[1].toLowerCase() : '';
        const isSelfClosing = token.endsWith('/>') || VOID_HTML_TAGS.has(tagName);

        // Keep short inline <tag>text</tag> on one line
        if (
          !isSelfClosing &&
          i + 2 < tokens.length &&
          !tokens[i + 1].trimStart().startsWith('<') &&
          tokens[i + 2].trim().toLowerCase() === `</${tagName}>` &&
          !tokens[i + 1].includes('\n') &&
          tokens[i + 1].trim().length <= 120
        ) {
          lines.push(`${indentStr.repeat(pad)}${token}${tokens[i + 1].trim()}${tokens[i + 2].trim()}`);
          i += 2;
          continue;
        }

        lines.push(`${indentStr.repeat(pad)}${token}`);
        if (!isSelfClosing) pad += 1;
        continue;
      }

      // Text node
      lines.push(`${indentStr.repeat(pad)}${token}`);
    }

    return lines.join('\n').trim();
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
        setSyntaxError(
          parserError[0].textContent ||
            tr('Invalid XML/HTML structure', 'XML/HTML 标签结构未闭合或语法有误', 'XML/HTML のタグ構造に誤りがあります')
        );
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
    showToast(tr('XML/HTML minified', '已完成 XML/HTML 紧凑压缩', 'XML/HTML を圧縮しました'));
  };

  const handleCopy = async () => {
    if (!output) return;
    const ok = await copyTextToClipboard(output);
    if (ok) {
      showToast(tr('Copied to clipboard', '已复制内容', 'コピーしました'));
    } else {
      showToast(tr('Copy failed. Please copy manually.', '复制失败，请手动复制', 'コピーに失敗しました'), 'error');
    }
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
    showToast(tr('File downloaded', '文件下载已就绪', 'ファイルを保存しました'));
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
          <span>{tr(`Input: ${input.length} chars`, `输入大小: ${input.length} 字符`, `入力: ${input.length} 文字`)}</span>
          <span>{tr(`Output: ${output.length} chars`, `输出大小: ${output.length} 字符`, `出力: ${output.length} 文字`)}</span>
          <span>{tr(`Indent: ${indent} spaces`, `缩进宽度: ${indent} 字符`, `インデント: ${indent}`)}</span>
          <span>
            {tr('Status:', '状态:', '状態:')}{' '}
            {syntaxError
              ? tr('Syntax warning', '存在语法提示', '構文警告あり')
              : tr('Well-formed', '结构完好', '正常')}
          </span>
        </div>
      }
    >
      <div className="flex flex-col h-full gap-4">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center gap-2 flex-wrap text-xs">
            <span className="font-medium text-slate-500">{tr('Indent:', '缩进设置:', 'インデント:')}</span>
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
                  {tr(`${sz} spaces`, `${sz} 空格`, `${sz} スペース`)}
                </button>
              ))}
            </div>

            <button
              onClick={handleMinify}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 font-medium rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors border border-slate-200/80 dark:border-slate-700"
            >
              <Minimize2 className="w-3.5 h-3.5" />
              <span>{tr('Minify (strip comments & spaces)', '压缩 Minify (去注释与多余空白)', '圧縮（コメント・空白除去）')}</span>
            </button>
          </div>
        </div>

        {/* Warning if XML has parse error */}
        {syntaxError && (
          <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 text-amber-800 dark:text-amber-200 text-xs flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-500" />
            <div>
              <div className="font-semibold">{tr('XML/HTML syntax notice', 'XML/HTML 语法校验提示', 'XML/HTML 構文チェック')}</div>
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
                {tr('Input XML / HTML', '输入 XML / HTML', '入力 XML / HTML')}
              </span>
              <span className="text-slate-400 font-mono">{tr(`${input.length} chars`, `${input.length} 字符`, `${input.length} 文字`)}</span>
            </div>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={tr('Paste unformatted XML / HTML here...', '在此粘贴未格式化的 XML / HTML 文本...', 'XML / HTML を貼り付け...')}
              className="flex-1 w-full p-4 font-mono text-xs leading-relaxed bg-transparent resize-none focus:outline-none text-slate-800 dark:text-slate-200"
              spellCheck={false}
            />
          </div>

          {/* Output */}
          <div className="flex flex-col min-h-[240px] sm:min-h-[280px] lg:min-h-0 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                {tr('Formatted output', '美化缩进结果', '整形結果')}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={handleCopy}
                  disabled={!output}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 transition-colors"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{tr('Copy', '复制', 'コピー')}</span>
                </button>
                <button
                  onClick={handleDownload}
                  disabled={!output}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{tr('Download', '下载', '保存')}</span>
                </button>
              </div>
            </div>
            <textarea
              value={output}
              readOnly
              placeholder={tr('Formatted XML / HTML will appear here...', '美化后的 XML / HTML 将在此呈现...', '整形結果がここに表示されます...')}
              className="flex-1 w-full p-4 font-mono text-xs leading-relaxed bg-slate-50/40 dark:bg-slate-900/60 resize-none focus:outline-none text-slate-800 dark:text-slate-200 select-all"
              spellCheck={false}
            />
          </div>
        </div>
      </div>
    </ToolLayout>
  );
};
