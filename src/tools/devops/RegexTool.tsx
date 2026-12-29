import React, { useState, useMemo } from 'react';
import { ToolLayout } from '../../components/common/ToolLayout';
import { TOOLS_LIST } from '../registry';
import { useApp } from '../../context/AppContext';
import { copyTextToClipboard } from '../../utils/clipboard';
import { Copy, Sparkles, BookOpen, AlertCircle, Replace } from 'lucide-react';

const toolMeta = TOOLS_LIST.find((t) => t.id === 'regex-tester')!;

const PRESETS = [
  { name: '中国大陆手机号', pattern: '^1[3-9]\\d{9}$', flags: 'g' },
  { name: '电子邮箱 (Email)', pattern: '[\\w.-]+@[\\w.-]+\\.[a-zA-Z]{2,}', flags: 'g' },
  { name: 'IPv4 地址', pattern: '\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b', flags: 'g' },
  { name: '网址链接 (URL)', pattern: 'https?:\\/\\/[\\w\\-\\.]+(?::\\d+)?(?:\\/[\\w\\-\\.\\/?%&=]*)?', flags: 'gi' },
  { name: '18位身份证号', pattern: '^[1-9]\\d{5}(?:18|19|20)\\d{2}(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\\d|3[01])\\d{3}[\\dXx]$', flags: 'g' },
  { name: '十六进制颜色码', pattern: '#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})\\b', flags: 'g' },
  { name: '中文字符', pattern: '[\\u4e00-\\u9fa5]+', flags: 'g' },
  { name: '日期 (YYYY-MM-DD)', pattern: '\\b\\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\\d|3[01])\\b', flags: 'g' },
];

export const RegexTool: React.FC = () => {
  const { showToast } = useApp();
  const [pattern, setPattern] = useState('\\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}\\b');
  const [flagG, setFlagG] = useState(true);
  const [flagI, setFlagI] = useState(true);
  const [flagM, setFlagM] = useState(false);
  const [flagS, setFlagS] = useState(false);

  const [testText, setTestText] = useState(
    toolMeta.sampleInput ||
      'Contact our team at support@devtools.io or dev-core@google.com! For billing, reach sales_ops@partner.org or call 13800138000.'
  );

  const [replaceText, setReplaceText] = useState('');
  const [showReplace, setShowReplace] = useState(false);

  // Compute matches
  const matchResult = useMemo(() => {
    if (!pattern) return { matches: [], error: null };
    let flags = '';
    if (flagG) flags += 'g';
    if (flagI) flags += 'i';
    if (flagM) flags += 'm';
    if (flagS) flags += 's';

    try {
      const reg = new RegExp(pattern, flags);
      const list: Array<{ text: string; index: number; groups: string[] }> = [];

      if (flagG) {
        let match: RegExpExecArray | null;
        let count = 0;
        while ((match = reg.exec(testText)) !== null && count < 500) {
          list.push({
            text: match[0],
            index: match.index,
            groups: match.slice(1),
          });
          count++;
          if (match[0].length === 0) reg.lastIndex++;
        }
      } else {
        const m = reg.exec(testText);
        if (m) {
          list.push({
            text: m[0],
            index: m.index,
            groups: m.slice(1),
          });
        }
      }

      let replaced = '';
      if (showReplace) {
        replaced = testText.replace(reg, replaceText);
      }

      return { matches: list, error: null, replaced };
    } catch (err: any) {
      return { matches: [], error: err.message, replaced: '' };
    }
  }, [pattern, flagG, flagI, flagM, flagS, testText, replaceText, showReplace]);

  const handleCopy = async (text: string) => {
    const ok = await copyTextToClipboard(text);
    if (ok) showToast('已复制');
  };

  return (
    <ToolLayout
      tool={toolMeta}
      onClear={() => {
        setTestText('');
        setPattern('');
      }}
      onLoadSample={() => {
        setPattern('\\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}\\b');
        setTestText(
          'Contact our team at support@devtools.io or dev-core@google.com! For billing, reach sales_ops@partner.org or call 13800138000.'
        );
      }}
      statusBar={
        <div className="flex items-center gap-4 flex-wrap">
          <span>匹配命中数量: {matchResult.matches.length} 处</span>
          <span>正则表达式状态: {matchResult.error ? '语法错误' : '有效'}</span>
          <span>文本字符数: {testText.length}</span>
        </div>
      }
    >
      <div className="flex flex-col h-full gap-4">
        {/* Pattern & Flags Bar */}
        <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
          <div className="flex items-center justify-between text-xs flex-wrap gap-2">
            <span className="font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap">
              正则表达式
            </span>
            <div className="flex items-center gap-3 flex-wrap">
              <label className="flex items-center gap-1 text-slate-600 dark:text-slate-300 cursor-pointer whitespace-nowrap">
                <input
                  type="checkbox"
                  checked={flagG}
                  onChange={(e) => setFlagG(e.target.checked)}
                  className="rounded border-slate-300"
                />
                <span className="font-mono">g (全局)</span>
              </label>
              <label className="flex items-center gap-1 text-slate-600 dark:text-slate-300 cursor-pointer whitespace-nowrap">
                <input
                  type="checkbox"
                  checked={flagI}
                  onChange={(e) => setFlagI(e.target.checked)}
                  className="rounded border-slate-300"
                />
                <span className="font-mono">i (忽略大小写)</span>
              </label>
              <label className="flex items-center gap-1 text-slate-600 dark:text-slate-300 cursor-pointer whitespace-nowrap">
                <input
                  type="checkbox"
                  checked={flagM}
                  onChange={(e) => setFlagM(e.target.checked)}
                  className="rounded border-slate-300"
                />
                <span className="font-mono">m (多行)</span>
              </label>
              <label className="flex items-center gap-1 text-slate-600 dark:text-slate-300 cursor-pointer whitespace-nowrap">
                <input
                  type="checkbox"
                  checked={flagS}
                  onChange={(e) => setFlagS(e.target.checked)}
                  className="rounded border-slate-300"
                />
                <span className="font-mono">s (dotAll)</span>
              </label>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-mono text-slate-400 text-lg">/</span>
            <input
              type="text"
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
              placeholder="在此输入正则表达式，如 \w+@\w+\.\w+..."
              className="flex-1 px-3 py-2 text-sm font-mono rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-1 focus:ring-[var(--primary)] text-slate-900 dark:text-white"
            />
            <span className="font-mono text-slate-400 text-sm">
              /{flagG ? 'g' : ''}{flagI ? 'i' : ''}{flagM ? 'm' : ''}{flagS ? 's' : ''}
            </span>
          </div>

          {matchResult.error && (
            <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{matchResult.error}</span>
            </div>
          )}

          {/* Quick Presets Bar */}
          <div className="flex items-center gap-2 overflow-x-auto pt-1 pb-0.5 text-xs">
            <span className="text-slate-400 shrink-0 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" style={{ color: 'var(--primary)' }} />
              常用预设:
            </span>
            {PRESETS.map((p) => (
              <button
                key={p.name}
                onClick={() => {
                  setPattern(p.pattern);
                  setFlagG(p.flags.includes('g'));
                  setFlagI(p.flags.includes('i'));
                  showToast(`已加载「${p.name}」正则表达式`);
                }}
                className="px-2 py-1 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 whitespace-nowrap transition-colors"
              >
                {p.name}
              </button>
            ))}
          </div>
        </div>

        {/* Text Area & Match Output */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1">
          {/* Test String Input */}
          <div className="flex flex-col bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden min-h-[220px] sm:min-h-[260px]">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                测试字符串 (Test String)
              </span>
              <button
                onClick={() => setShowReplace(!showReplace)}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded transition-colors ${
                  showReplace ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 font-medium' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Replace className="w-3 h-3" />
                <span>替换测试</span>
              </button>
            </div>

            <textarea
              value={testText}
              onChange={(e) => setTestText(e.target.value)}
              placeholder="在此粘贴待测试的长文本..."
              className="flex-1 w-full p-4 font-mono text-xs leading-relaxed bg-transparent resize-none focus:outline-none text-slate-800 dark:text-slate-200 min-h-[180px] sm:min-h-[220px]"
              spellCheck={false}
            />

            {showReplace && (
              <div className="p-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex items-center gap-2 text-xs">
                <span className="text-slate-500 shrink-0">替换为:</span>
                <input
                  type="text"
                  value={replaceText}
                  onChange={(e) => setReplaceText(e.target.value)}
                  placeholder="替换文本内容，可使用 $1, $2 捕获组..."
                  className="flex-1 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-mono focus:outline-none"
                />
              </div>
            )}
          </div>

          {/* Match Results List or Replace Output */}
          <div className="flex flex-col bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden min-h-[220px] sm:min-h-[260px]">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                {showReplace ? '替换预览结果' : `匹配结果 (${matchResult.matches.length})`}
              </span>
              {showReplace && (
                <button
                  onClick={() => handleCopy(matchResult.replaced || '')}
                  className="text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 flex items-center gap-1"
                >
                  <Copy className="w-3 h-3" />
                  <span>复制结果</span>
                </button>
              )}
            </div>

            {showReplace ? (
              <div className="flex-1 p-4 overflow-y-auto font-mono text-xs leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-wrap select-all">
                {matchResult.replaced || '无替换结果'}
              </div>
            ) : (
              <div className="flex-1 p-3 overflow-y-auto space-y-2">
                {matchResult.matches.length === 0 ? (
                  <div className="py-12 text-center text-xs text-slate-400">
                    暂无匹配命中项，请检查正则表达式与测试文本
                  </div>
                ) : (
                  matchResult.matches.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-lg bg-slate-50/80 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 text-xs"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold font-mono" style={{ color: 'var(--primary)' }}>
                            #{idx + 1}
                          </span>
                          <span className="text-[11px] text-slate-400">
                            索引位置: [{item.index} - {item.index + item.text.length}]
                          </span>
                        </div>
                        <button
                          onClick={() => handleCopy(item.text)}
                          className="p-1 text-slate-400 hover:text-cyan-500"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="p-2 rounded bg-white dark:bg-slate-900 font-mono text-slate-800 dark:text-slate-100 select-all break-all border border-slate-100 dark:border-slate-800">
                        {item.text}
                      </div>
                      {item.groups.length > 0 && (
                        <div className="mt-1.5 pt-1.5 border-t border-slate-100 dark:border-slate-800/60 text-[11px] text-slate-500 dark:text-slate-400 space-y-0.5">
                          {item.groups.map((g, gIdx) => (
                            <div key={gIdx} className="font-mono">
                              捕获组 ${gIdx + 1}: <span className="text-purple-600 dark:text-purple-400">{g}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </ToolLayout>
  );
};
