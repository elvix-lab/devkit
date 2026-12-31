import React, { useState, useEffect } from 'react';
import { ToolLayout } from '../../components/common/ToolLayout';
import { TOOLS_LIST } from '../registry';
import { useApp } from '../../context/AppContext';
import { copyTextToClipboard } from '../../utils/clipboard';
import { Copy, Sparkles, AlertCircle, Replace } from 'lucide-react';

const toolMeta = TOOLS_LIST.find((t) => t.id === 'regex-tester')!;

const PRESETS = [
  { name: { en: 'China Mobile', zh: '中国大陆手机号', ja: '中国携帯番号' }, pattern: '^1[3-9]\\d{9}$', flags: 'gm' },
  { name: { en: 'Email', zh: '电子邮箱 (Email)', ja: 'メールアドレス' }, pattern: '[\\w.-]+@[\\w.-]+\\.[a-zA-Z]{2,}', flags: 'g' },
  { name: { en: 'IPv4', zh: 'IPv4 地址', ja: 'IPv4 アドレス' }, pattern: '\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b', flags: 'g' },
  { name: { en: 'URL', zh: '网址链接 (URL)', ja: 'URL' }, pattern: 'https?:\\/\\/[\\w\\-\\.]+(?::\\d+)?(?:\\/[\\w\\-\\.\\/?%&=]*)?', flags: 'gi' },
  { name: { en: 'CN ID (18-digit)', zh: '18位身份证号', ja: '中国ID番号(18桁)' }, pattern: '^[1-9]\\d{5}(?:18|19|20)\\d{2}(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\\d|3[01])\\d{3}[\\dXx]$', flags: 'gm' },
  { name: { en: 'Hex Color', zh: '十六进制颜色码', ja: '16進カラーコード' }, pattern: '#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})\\b', flags: 'g' },
  { name: { en: 'CJK Chars', zh: '中文字符', ja: '漢字 (CJK)' }, pattern: '[\\u4e00-\\u9fa5]+', flags: 'g' },
  { name: { en: 'Date (YYYY-MM-DD)', zh: '日期 (YYYY-MM-DD)', ja: '日付 (YYYY-MM-DD)' }, pattern: '\\b\\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\\d|3[01])\\b', flags: 'g' },
];

type RegexMatchItem = { text: string; index: number; groups: string[] };
type RegexMatchResult = { matches: RegexMatchItem[]; error: string | null; replaced: string };

const REGEX_TIMEOUT_MS = 1200;

const REGEX_WORKER_SOURCE = `
self.onmessage = function(e) {
  const { pattern, flags, testText, replaceText, showReplace, isGlobal } = e.data;
  try {
    const reg = new RegExp(pattern, flags);
    const list = [];
    if (isGlobal) {
      let match;
      let count = 0;
      while ((match = reg.exec(testText)) !== null && count < 500) {
        list.push({ text: match[0], index: match.index, groups: match.slice(1) });
        count++;
        if (match[0].length === 0) reg.lastIndex++;
      }
    } else {
      const m = reg.exec(testText);
      if (m) list.push({ text: m[0], index: m.index, groups: m.slice(1) });
    }
    const replaced = showReplace ? testText.replace(reg, replaceText) : '';
    self.postMessage({ matches: list, error: null, replaced });
  } catch (err) {
    self.postMessage({ matches: [], error: err && err.message ? err.message : 'Invalid regular expression', replaced: '' });
  }
};
`;

export const RegexTool: React.FC = () => {
  const { showToast, tr } = useApp();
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
  const [matchResult, setMatchResult] = useState<RegexMatchResult>({
    matches: [],
    error: null,
    replaced: '',
  });

  // Compute matches inside a disposable Web Worker with timeout guard (prevents ReDoS UI freezes)
  useEffect(() => {
    if (!pattern) {
      setMatchResult({ matches: [], error: null, replaced: '' });
      return;
    }

    let flags = '';
    if (flagG) flags += 'g';
    if (flagI) flags += 'i';
    if (flagM) flags += 'm';
    if (flagS) flags += 's';

    if (typeof Worker === 'undefined' || typeof Blob === 'undefined') {
      try {
        const reg = new RegExp(pattern, flags);
        const list: RegexMatchItem[] = [];
        if (flagG) {
          let match: RegExpExecArray | null;
          let count = 0;
          while ((match = reg.exec(testText)) !== null && count < 500) {
            list.push({ text: match[0], index: match.index, groups: match.slice(1) });
            count++;
            if (match[0].length === 0) reg.lastIndex++;
          }
        } else {
          const m = reg.exec(testText);
          if (m) list.push({ text: m[0], index: m.index, groups: m.slice(1) });
        }
        const replaced = showReplace ? testText.replace(reg, replaceText) : '';
        setMatchResult({ matches: list, error: null, replaced });
      } catch (err: any) {
        setMatchResult({ matches: [], error: err.message, replaced: '' });
      }
      return;
    }

    let cancelled = false;
    const blob = new Blob([REGEX_WORKER_SOURCE], { type: 'text/javascript' });
    const workerUrl = URL.createObjectURL(blob);
    const worker = new Worker(workerUrl);

    const timer = window.setTimeout(() => {
      if (!cancelled) {
        worker.terminate();
        URL.revokeObjectURL(workerUrl);
        setMatchResult({
          matches: [],
          error: tr(
            `Regex timed out (>${REGEX_TIMEOUT_MS}ms). Possible catastrophic backtracking—simplify the pattern.`,
            `正则执行超时（>${REGEX_TIMEOUT_MS}ms），可能存在灾难性回溯，请简化表达式`,
            `正規表現がタイムアウトしました（>${REGEX_TIMEOUT_MS}ms）。パターンを簡素化してください`
          ),
          replaced: '',
        });
      }
    }, REGEX_TIMEOUT_MS);

    worker.onmessage = (event: MessageEvent<RegexMatchResult>) => {
      if (!cancelled) {
        window.clearTimeout(timer);
        setMatchResult(event.data);
        worker.terminate();
        URL.revokeObjectURL(workerUrl);
      }
    };

    worker.onerror = () => {
      if (!cancelled) {
        window.clearTimeout(timer);
        setMatchResult({
          matches: [],
          error: tr('Regex execution failed. Check syntax.', '正则匹配执行异常，请检查表达式语法', '正規表現の実行に失敗しました。構文を確認してください'),
          replaced: '',
        });
        worker.terminate();
        URL.revokeObjectURL(workerUrl);
      }
    };

    worker.postMessage({
      pattern,
      flags,
      testText,
      replaceText,
      showReplace,
      isGlobal: flagG,
    });

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(workerUrl);
    };
  }, [pattern, flagG, flagI, flagM, flagS, testText, replaceText, showReplace, tr]);

  const handleCopy = async (text: string) => {
    const ok = await copyTextToClipboard(text);
    if (ok) showToast(tr('Copied', '已复制', 'コピーしました'));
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
        setFlagG(true);
        setFlagI(true);
        setFlagM(false);
        setFlagS(false);
        setTestText(
          'Contact our team at support@devtools.io or dev-core@google.com! For billing, reach sales_ops@partner.org or call 13800138000.'
        );
      }}
      statusBar={
        <div className="flex items-center gap-4 flex-wrap">
          <span>{tr('Matches:', '匹配命中数量:', '一致数:')} {matchResult.matches.length}</span>
          <span>{tr('Status:', '正则表达式状态:', '状態:')} {matchResult.error ? tr('Error / Timeout', '错误 / 超时', 'エラー / タイムアウト') : tr('Valid', '有效', '有効')}</span>
          <span>{tr('Text length:', '文本字符数:', '文字数:')} {testText.length}</span>
        </div>
      }
    >
      <div className="flex flex-col h-full gap-4">
        {/* Pattern & Flags Bar */}
        <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
          <div className="flex items-center justify-between text-xs flex-wrap gap-2">
            <span className="font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap">
              {tr('Regular Expression', '正则表达式', '正規表現')}
            </span>
            <div className="flex items-center gap-3 flex-wrap">
              <label className="flex items-center gap-1 text-slate-600 dark:text-slate-300 cursor-pointer whitespace-nowrap">
                <input
                  type="checkbox"
                  checked={flagG}
                  onChange={(e) => setFlagG(e.target.checked)}
                  className="rounded border-slate-300"
                />
                <span className="font-mono">{tr('g (global)', 'g (全局)', 'g (グローバル)')}</span>
              </label>
              <label className="flex items-center gap-1 text-slate-600 dark:text-slate-300 cursor-pointer whitespace-nowrap">
                <input
                  type="checkbox"
                  checked={flagI}
                  onChange={(e) => setFlagI(e.target.checked)}
                  className="rounded border-slate-300"
                />
                <span className="font-mono">{tr('i (ignore case)', 'i (忽略大小写)', 'i (大小無視)')}</span>
              </label>
              <label className="flex items-center gap-1 text-slate-600 dark:text-slate-300 cursor-pointer whitespace-nowrap">
                <input
                  type="checkbox"
                  checked={flagM}
                  onChange={(e) => setFlagM(e.target.checked)}
                  className="rounded border-slate-300"
                />
                <span className="font-mono">{tr('m (multiline)', 'm (多行)', 'm (複数行)')}</span>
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
              placeholder={tr('Enter regex pattern, e.g. \\w+@\\w+\\.\\w+...', '在此输入正则表达式，如 \\w+@\\w+\\.\\w+...', '正規表現を入力 (例: \\w+@\\w+\\.\\w+)...')}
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
              {tr('Presets:', '常用预设:', 'プリセット:')}
            </span>
            {PRESETS.map((p) => {
              const pName = tr(p.name.en, p.name.zh, p.name.ja);
              return (
                <button
                  key={p.name.en}
                  onClick={() => {
                    setPattern(p.pattern);
                    setFlagG(p.flags.includes('g'));
                    setFlagI(p.flags.includes('i'));
                    setFlagM(p.flags.includes('m'));
                    setFlagS(p.flags.includes('s'));
                    showToast(tr(`Loaded "${pName}" pattern`, `已加载「${pName}」正则表达式`, `「${pName}」を読み込みました`));
                  }}
                  className="px-2 py-1 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 whitespace-nowrap transition-colors"
                >
                  {pName}
                </button>
              );
            })}
          </div>
        </div>

        {/* Text Area & Match Output */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1">
          {/* Test String Input */}
          <div className="flex flex-col bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden min-h-[220px] sm:min-h-[260px]">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                {tr('Test String', '测试字符串 (Test String)', 'テスト文字列')}
              </span>
              <button
                onClick={() => setShowReplace(!showReplace)}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded transition-colors ${
                  showReplace ? 'font-medium bg-[rgba(var(--primary-rgb),0.12)] text-[var(--primary)]' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <Replace className="w-3 h-3" />
                <span>{tr('Replace', '替换测试', '置換テスト')}</span>
              </button>
            </div>

            <textarea
              value={testText}
              onChange={(e) => setTestText(e.target.value)}
              placeholder={tr('Paste text to test against the regex...', '在此粘贴待测试的长文本...', 'テストするテキストを貼り付け...')}
              className="flex-1 w-full p-4 font-mono text-xs leading-relaxed bg-transparent resize-none focus:outline-none text-slate-800 dark:text-slate-200 min-h-[180px] sm:min-h-[220px]"
              spellCheck={false}
            />

            {showReplace && (
              <div className="p-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex items-center gap-2 text-xs">
                <span className="text-slate-500 shrink-0">{tr('Replace with:', '替换为:', '置換後:')}</span>
                <input
                  type="text"
                  value={replaceText}
                  onChange={(e) => setReplaceText(e.target.value)}
                  placeholder={tr('Replacement text ($1, $2 supported)...', '替换文本内容，可使用 $1, $2 捕获组...', '置換テキスト ($1, $2 使用可)...')}
                  className="flex-1 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-mono focus:outline-none"
                />
              </div>
            )}
          </div>

          {/* Match Results List or Replace Output */}
          <div className="flex flex-col bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden min-h-[220px] sm:min-h-[260px]">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                {showReplace
                  ? tr('Replacement Preview', '替换预览结果', '置換プレビュー')
                  : tr(`Matches (${matchResult.matches.length})`, `匹配结果 (${matchResult.matches.length})`, `一致結果 (${matchResult.matches.length})`)}
              </span>
              {showReplace && (
                <button
                  onClick={() => handleCopy(matchResult.replaced || '')}
                  className="text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 flex items-center gap-1"
                >
                  <Copy className="w-3 h-3" />
                  <span>{tr('Copy result', '复制结果', '結果をコピー')}</span>
                </button>
              )}
            </div>

            {showReplace ? (
              <div className="flex-1 p-4 overflow-y-auto font-mono text-xs leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-wrap select-all">
                {matchResult.replaced || tr('No replacement output', '无替换结果', '置換結果がありません')}
              </div>
            ) : (
              <div className="flex-1 p-3 overflow-y-auto space-y-2">
                {matchResult.matches.length === 0 ? (
                  <div className="py-12 text-center text-xs text-slate-400">
                    {tr('No matches found. Check your pattern and test string.', '暂无匹配命中项，请检查正则表达式与测试文本', '一致する項目がありません。パターンと文字列を確認してください')}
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
                            {tr('Range:', '索引位置:', '位置:')} [{item.index} - {item.index + item.text.length}]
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
                              {tr(`Group $${gIdx + 1}:`, `捕获组 $${gIdx + 1}:`, `グループ $${gIdx + 1}:`)} <span className="text-purple-600 dark:text-purple-400">{g}</span>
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
