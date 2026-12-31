import React, { useState, useMemo } from 'react';
import { ToolLayout } from '../../components/common/ToolLayout';
import { TOOLS_LIST } from '../registry';
import { useApp } from '../../context/AppContext';
import { copyTextToClipboard } from '../../utils/clipboard';
import {
  Type,
  Copy,
  Check,
  RotateCcw,
  Sparkles,
  AlignLeft,
  Clock,
  FileText,
  Binary,
  ArrowRightLeft,
  ListFilter,
  CheckCheck,
} from 'lucide-react';

const toolMeta = TOOLS_LIST.find((t) => t.id === 'text-inspector')!;

export const TextInspectorTool: React.FC = () => {
  const { showToast, tr } = useApp();
  const [text, setText] = useState(toolMeta.sampleInput || '');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Calculate comprehensive text statistics
  const stats = useMemo(() => {
    const raw = text;
    const totalChars = raw.length;
    const charsNoSpaces = raw.replace(/\s/g, '').length;

    // Chinese characters (including CJK Unified Ideographs)
    const chineseMatch = raw.match(/[\u4e00-\u9fa5\u3400-\u4dbf]/g);
    const chineseChars = chineseMatch ? chineseMatch.length : 0;

    // English words
    const wordsMatch = raw.match(/[a-zA-Z0-9]+(?:'[a-zA-Z0-9]+)?/g);
    const words = wordsMatch ? wordsMatch.length : 0;

    // Numbers
    const numbersMatch = raw.match(/\d/g);
    const numbersCount = numbersMatch ? numbersMatch.length : 0;

    // Whitespaces
    const whitespaceMatch = raw.match(/\s/g);
    const whitespaceCount = whitespaceMatch ? whitespaceMatch.length : 0;

    // Punctuation and symbols
    const punctMatch = raw.match(/[^\w\s\u4e00-\u9fa5\u3400-\u4dbf]/g);
    const punctuationCount = punctMatch ? punctMatch.length : 0;

    // Lines & Paragraphs
    const lines = raw ? raw.split('\n') : [];
    const totalLines = lines.length;
    const nonEmptyLines = lines.filter((l) => l.trim().length > 0).length;
    const paragraphs = raw
      ? raw
          .split(/\n\s*\n/)
          .map((p) => p.trim())
          .filter(Boolean).length
      : 0;

    // Byte lengths
    const utf8Bytes = new TextEncoder().encode(raw).length;
    const utf16Bytes = totalChars * 2;

    // Estimated reading time (avg 350 cpm Chinese or 220 wpm English)
    const estimatedReadingMinutes = Math.max(
      0.1,
      (chineseChars / 350) + (words / 220)
    );
    const readingTimeSec = Math.round(estimatedReadingMinutes * 60);

    return {
      totalChars,
      charsNoSpaces,
      chineseChars,
      words,
      numbersCount,
      whitespaceCount,
      punctuationCount,
      totalLines,
      nonEmptyLines,
      paragraphs,
      utf8Bytes,
      utf16Bytes,
      readingTimeSec,
    };
  }, [text]);

  // Convert current text into different naming conventions
  const caseConversions = useMemo(() => {
    // Extract tokens
    const trimmed = text.trim();
    if (!trimmed) return [];

    // Split text or first line into tokens
    const sample = trimmed.split('\n')[0].slice(0, 120);
    // Split on spaces, underscores, hyphens, and camelCase boundaries
    const words = sample
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .replace(/[^a-zA-Z0-9\u4e00-\u9fa5]+/g, ' ')
      .trim()
      .split(/\s+/)
      .filter(Boolean);

    if (words.length === 0) return [];

    const lowerWords = words.map((w) => w.toLowerCase());
    const capitalizedWords = words.map(
      (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()
    );

    const camelCase =
      lowerWords[0] + capitalizedWords.slice(1).join('');
    const pascalCase = capitalizedWords.join('');
    const snakeCase = lowerWords.join('_');
    const constantCase = lowerWords.join('_').toUpperCase();
    const kebabCase = lowerWords.join('-');
    const titleCase = capitalizedWords.join(' ');
    const dotCase = lowerWords.join('.');
    const pathCase = lowerWords.join('/');
    const sentenceCase =
      sample.charAt(0).toUpperCase() + sample.slice(1).toLowerCase();

    return [
      { label: tr('camelCase', 'camelCase (小驼峰)', 'camelCase (キャメル)'), value: camelCase, desc: tr('JS/TS variables & functions', 'JS/TS 变量与函数名', 'JS/TS の変数・関数名') },
      { label: tr('PascalCase', 'PascalCase (大驼峰)', 'PascalCase (パスカル)'), value: pascalCase, desc: tr('Classes & React components', '类名与 React 组件名', 'クラス・React コンポーネント名') },
      { label: tr('snake_case', 'snake_case (下划线)', 'snake_case (スネーク)'), value: snakeCase, desc: tr('Python/SQL field names', 'Python/SQL 字段命名', 'Python/SQL フィールド名') },
      { label: tr('CONSTANT_CASE', 'CONSTANT_CASE (常量全大写)', 'CONSTANT_CASE (定数)'), value: constantCase, desc: tr('Constants & env vars', '全局常量与环境变量', 'グローバル定数・環境変数') },
      { label: tr('kebab-case', 'kebab-case (短横线)', 'kebab-case (ケバブ)'), value: kebabCase, desc: tr('CSS classes & URL paths', 'CSS 类名与 URL 路径', 'CSS クラス・URL パス') },
      { label: tr('Title Case', 'Title Case (标题风格)', 'Title Case (タイトル)'), value: titleCase, desc: tr('Headings & navigation', '文章或导航标题', '見出し・ナビゲーション') },
      { label: tr('dot.case', 'dot.case (点分隔)', 'dot.case (ドット区切り)'), value: dotCase, desc: tr('Config keys & package names', '配置键名或包名路径', '設定キー・パッケージ名') },
      { label: tr('path/case', 'path/case (路径风格)', 'path/case (パス区切り)'), value: pathCase, desc: tr('File paths & routes', '文件目录与路由', 'ファイルパス・ルート') },
      { label: tr('Sentence case', 'Sentence case (句首大写)', 'Sentence case (文頭大文字)'), value: sentenceCase, desc: tr('Standard sentence capitalization', '常规句子大写', '通常の文頭大文字') },
    ];
  }, [text, tr]);

  const handleCopy = async (val: string, key: string) => {
    const ok = await copyTextToClipboard(val);
    if (!ok) return;
    setCopiedKey(key);
    showToast(tr(`Copied: ${val.slice(0, 30)}${val.length > 30 ? '...' : ''}`, `已复制: ${val.slice(0, 30)}${val.length > 30 ? '...' : ''}`, `コピーしました: ${val.slice(0, 30)}${val.length > 30 ? '...' : ''}`), 'success');
    setTimeout(() => setCopiedKey(null), 1500);
  };

  // Text quick operations
  const applyTextAction = (action: string) => {
    switch (action) {
      case 'trim':
        setText((prev) =>
          prev
            .split('\n')
            .map((line) => line.trim())
            .join('\n')
        );
        showToast(tr('Trimmed leading & trailing spaces', '已去除每行首尾空格', '各行の前後の空白を削除しました'));
        break;
      case 'removeEmptyLines':
        setText((prev) =>
          prev
            .split('\n')
            .filter((line) => line.trim().length > 0)
            .join('\n')
        );
        showToast(tr('Removed empty lines', '已移除所有多余空行', '空行を削除しました'));
        break;
      case 'deduplicate': {
        const seen = new Set<string>();
        const result: string[] = [];
        for (const line of text.split('\n')) {
          if (!seen.has(line)) {
            seen.add(line);
            result.push(line);
          }
        }
        setText(result.join('\n'));
        showToast(tr('Deduplicated lines', '已对文本行去重', '重複行を削除しました'));
        break;
      }
      case 'sortAsc':
        setText((prev) => prev.split('\n').sort((a, b) => a.localeCompare(b)).join('\n'));
        showToast(tr('Sorted A–Z', '已按 A-Z 升序排列', 'A–Z の昇順に並べ替えました'));
        break;
      case 'sortDesc':
        setText((prev) => prev.split('\n').sort((a, b) => b.localeCompare(a)).join('\n'));
        showToast(tr('Sorted Z–A', '已按 Z-A 降序排列', 'Z–A の降順に並べ替えました'));
        break;
      case 'reverse':
        setText((prev) => prev.split('').reverse().join(''));
        showToast(tr('Reversed characters', '已反转字符', '文字を反転しました'));
        break;
      default:
        break;
    }
  };

  return (
    <ToolLayout
      tool={toolMeta}
      onClear={() => setText('')}
      onLoadSample={() => setText(toolMeta.sampleInput || '')}
      statusBar={
        <div className="flex items-center gap-4 flex-wrap text-xs">
          <span>{tr('Chars', '总字符数', '総文字数')}: <strong>{stats.totalChars}</strong></span>
          <span>{tr('CJK', '汉字', '漢字')}: <strong>{stats.chineseChars}</strong></span>
          <span>{tr('Words', '单词', '単語')}: <strong>{stats.words}</strong></span>
          <span>{tr('Lines', '行数', '行数')}: <strong>{stats.totalLines}</strong></span>
          <span>UTF-8: <strong>{stats.utf8Bytes} B</strong></span>
          <span>{tr('Read time', '预估朗读', '読了目安')}: <strong>{stats.readingTimeSec}{tr('s', ' 秒', '秒')}</strong></span>
        </div>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 h-full">
        {/* Left Input and Quick Actions */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="flex-1 flex flex-col bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs overflow-hidden">
            <div className="p-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-500" />
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  {tr('Input text to inspect & transform', '输入待统计与转换的文本', '解析・変換するテキストを入力')}
                </span>
              </div>
              <span className="text-[11px] font-mono text-slate-400">
                {stats.totalChars} {tr('chars', '字符', '文字')} / {stats.totalLines} {tr('lines', '行', '行')}
              </span>
            </div>

            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={tr('Paste or type text, identifiers, or multi-line logs...', '在此粘贴或输入任意中英文文本、代码标识符或多行日志...', 'テキスト、識別子、複数行ログを貼り付けまたは入力...')}
              className="flex-1 w-full p-3.5 text-xs font-mono bg-transparent border-0 focus:outline-none resize-none text-slate-800 dark:text-slate-100 placeholder-slate-400 leading-relaxed"
              rows={12}
            />

            {/* Quick clean actions */}
            <div className="p-2.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/30 flex items-center gap-2 flex-wrap text-xs">
              <span className="text-[11px] text-slate-400 mr-1 flex items-center gap-1">
                <ListFilter className="w-3 h-3" />
                {tr('Quick clean:', '快捷清洗:', 'クイック整形:')}
              </span>
              <button
                onClick={() => applyTextAction('trim')}
                className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 text-slate-600 dark:text-slate-300 transition-colors text-[11px]"
              >
                {tr('Trim lines', '去除行首尾空格', '前後空白を削除')}
              </button>
              <button
                onClick={() => applyTextAction('removeEmptyLines')}
                className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 text-slate-600 dark:text-slate-300 transition-colors text-[11px]"
              >
                {tr('Remove empty lines', '移除多余空行', '空行を削除')}
              </button>
              <button
                onClick={() => applyTextAction('deduplicate')}
                className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 text-slate-600 dark:text-slate-300 transition-colors text-[11px]"
              >
                {tr('Deduplicate', '行去重', '重複行削除')}
              </button>
              <button
                onClick={() => applyTextAction('sortAsc')}
                className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 text-slate-600 dark:text-slate-300 transition-colors text-[11px]"
              >
                {tr('Sort A–Z', '升序 A-Z', '昇順 A–Z')}
              </button>
              <button
                onClick={() => applyTextAction('sortDesc')}
                className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 text-slate-600 dark:text-slate-300 transition-colors text-[11px]"
              >
                {tr('Sort Z–A', '降序 Z-A', '降順 Z–A')}
              </button>
              <button
                onClick={() => applyTextAction('reverse')}
                className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 text-slate-600 dark:text-slate-300 transition-colors text-[11px]"
              >
                {tr('Reverse', '反转字符', '文字を反転')}
              </button>
            </div>
          </div>

          {/* Naming Conventions Converter Panel */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <ArrowRightLeft className="w-4 h-4 text-sky-500" />
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  {tr('Case & naming converter (first line)', '代码变量命名风格转换 (基于首行或选区)', '命名規則変換 (先頭行ベース)')}
                </span>
              </div>
              <span className="text-[11px] text-slate-400">{tr('Click to copy', '点击任意项一键复制', 'クリックでコピー')}</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {caseConversions.map((conv, idx) => (
                <div
                  key={idx}
                  onClick={() => handleCopy(conv.value, conv.label)}
                  className="group flex items-center justify-between p-2.5 rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-slate-50/50 dark:bg-slate-800/40 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-[transform,background-color,border-color,color,box-shadow,opacity]"
                >
                  <div className="min-w-0 flex-1 mr-2">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                        {conv.label}
                      </span>
                    </div>
                    <div className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {conv.value || '-'}
                    </div>
                  </div>
                  <div className="shrink-0 p-1.5 rounded-lg text-slate-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 group-hover:bg-emerald-50 dark:group-hover:bg-emerald-950/40 transition-colors">
                    {copiedKey === conv.label ? (
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Statistics Dashboard */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs p-4 flex flex-col gap-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-500" />
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  {tr('Live text statistics', '多维度实时统计指标', 'リアルタイム統計')}
                </span>
              </div>
              <button
                onClick={() => {
                  const report = tr(
                    `[Text Inspection Report]
Total characters: ${stats.totalChars} (no spaces: ${stats.charsNoSpaces})
CJK characters: ${stats.chineseChars}
Words: ${stats.words}
Digits: ${stats.numbersCount}
Punctuation: ${stats.punctuationCount}
Lines: ${stats.totalLines} (non-empty: ${stats.nonEmptyLines})
Paragraphs: ${stats.paragraphs}
UTF-8 size: ${stats.utf8Bytes} bytes
Estimated read time: ${stats.readingTimeSec} s`,
                    `【DevTools 文本统计报告】
总字符数: ${stats.totalChars} (不含空格: ${stats.charsNoSpaces})
中文字符: ${stats.chineseChars}
英文单词: ${stats.words}
数字个数: ${stats.numbersCount}
标点符号: ${stats.punctuationCount}
总行数: ${stats.totalLines} (有效行: ${stats.nonEmptyLines})
段落数: ${stats.paragraphs}
UTF-8 大小: ${stats.utf8Bytes} 字节
预估朗读时间: ${stats.readingTimeSec} 秒`,
                    `【テキスト統計レポート】
総文字数: ${stats.totalChars} (空白除く: ${stats.charsNoSpaces})
漢字: ${stats.chineseChars}
単語数: ${stats.words}
数字: ${stats.numbersCount}
記号: ${stats.punctuationCount}
総行数: ${stats.totalLines} (有効行: ${stats.nonEmptyLines})
段落数: ${stats.paragraphs}
UTF-8 サイズ: ${stats.utf8Bytes} バイト
読了目安: ${stats.readingTimeSec} 秒`
                  );
                  handleCopy(report, 'report');
                }}
                className="flex items-center gap-1 px-2.5 py-1 text-[11px] rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 transition-colors font-medium"
              >
                <Copy className="w-3 h-3" />
                <span>{tr('Copy report', '复制统计报告', 'レポートをコピー')}</span>
              </button>
            </div>

            {/* Highlight Cards */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-3 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-800/40">
                <span className="text-[11px] text-emerald-700 dark:text-emerald-300 font-medium block">
                  {tr('Total chars (incl. spaces)', '总字符数 (含空格)', '総文字数 (空白含む)')}
                </span>
                <span className="font-mono text-2xl font-bold text-emerald-800 dark:text-emerald-200">
                  {stats.totalChars.toLocaleString()}
                </span>
                <span className="text-[10px] text-emerald-600/80 dark:text-emerald-400/80 block mt-0.5">
                  {tr('No spaces', '不含空格', '空白除く')}: {stats.charsNoSpaces.toLocaleString()}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-sky-50/60 dark:bg-sky-950/30 border border-sky-200/60 dark:border-sky-800/40">
                <span className="text-[11px] text-sky-700 dark:text-sky-300 font-medium block">
                  {tr('CJK characters', '中文字符 (汉字)', '漢字 (CJK)')}
                </span>
                <span className="font-mono text-2xl font-bold text-sky-800 dark:text-sky-200">
                  {stats.chineseChars.toLocaleString()}
                </span>
                <span className="text-[10px] text-sky-600/80 dark:text-sky-400/80 block mt-0.5">
                  {tr('Share', '占总字符', '全体比')} {stats.totalChars > 0 ? ((stats.chineseChars / stats.totalChars) * 100).toFixed(1) : 0}%
                </span>
              </div>

              <div className="p-3 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-200/60 dark:border-indigo-800/40">
                <span className="text-[11px] text-indigo-700 dark:text-indigo-300 font-medium block">
                  {tr('Words', '英文单词数', '単語数')}
                </span>
                <span className="font-mono text-2xl font-bold text-indigo-800 dark:text-indigo-200">
                  {stats.words.toLocaleString()}
                </span>
                <span className="text-[10px] text-indigo-600/80 dark:text-indigo-400/80 block mt-0.5">
                  {tr('Digits', '数字个数', '数字')}: {stats.numbersCount}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-amber-50/60 dark:bg-amber-950/30 border border-amber-200/60 dark:border-amber-800/40">
                <span className="text-[11px] text-amber-700 dark:text-amber-300 font-medium block">
                  {tr('Lines / Paragraphs', '总行数 / 段落', '総行数 / 段落')}
                </span>
                <span className="font-mono text-2xl font-bold text-amber-800 dark:text-amber-200">
                  {stats.totalLines} <span className="text-xs font-normal text-amber-600">{tr('lines', '行', '行')}</span>
                </span>
                <span className="text-[10px] text-amber-600/80 dark:text-amber-400/80 block mt-0.5">
                  {tr('Non-empty', '非空行', '有効行')}: {stats.nonEmptyLines} · {tr('Paragraphs', '段落', '段落')}: {stats.paragraphs}
                </span>
              </div>
            </div>

            {/* Detailed metric rows */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/70 text-xs">
                <span className="text-slate-600 dark:text-slate-300">{tr('Punctuation & symbols', '标点与特殊符号', '句読点・記号')}</span>
                <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                  {stats.punctuationCount}
                </span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/70 text-xs">
                <span className="text-slate-600 dark:text-slate-300">{tr('Whitespace (spaces/tabs/newlines)', '空白字符 (空格/Tab/换行)', '空白文字 (スペース/タブ/改行)')}</span>
                <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                  {stats.whitespaceCount}
                </span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/70 text-xs">
                <span className="text-slate-600 dark:text-slate-300">{tr('UTF-8 byte size', 'UTF-8 字节容量', 'UTF-8 バイトサイズ')}</span>
                <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                  {stats.utf8Bytes.toLocaleString()} Bytes ({(stats.utf8Bytes / 1024).toFixed(2)} KB)
                </span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/70 text-xs">
                <span className="text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  {tr('Estimated read time', '预估朗读 / 播报耗时', '推定読了時間')}
                </span>
                <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                  {tr(`~${stats.readingTimeSec} s`, `约 ${stats.readingTimeSec} 秒`, `約 ${stats.readingTimeSec} 秒`)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
};
