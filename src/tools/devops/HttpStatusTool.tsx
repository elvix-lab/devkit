import React, { useState, useMemo } from 'react';
import { ToolLayout } from '../../components/common/ToolLayout';
import { TOOLS_LIST } from '../registry';
import { useApp } from '../../context/AppContext';
import { copyTextToClipboard } from '../../utils/clipboard';
import { Search, Copy, Check, Filter, Layers, CheckCircle2, AlertTriangle, XCircle, ArrowRightCircle, Info } from 'lucide-react';
import { getStatusCodes, HttpStatusCodeItem } from './http/statusCodes';

const toolMeta = TOOLS_LIST.find((t) => t.id === 'http-status')!;

const CATEGORY_META = [
  { id: 'all', label: { en: 'All', zh: '全部状态码', ja: 'すべて' }, desc: { en: 'Full standard set', zh: '全量标准', ja: '標準一覧' }, icon: Layers, color: 'slate' },
  { id: '1xx', label: { en: '1xx Info', zh: '1xx 信息响应', ja: '1xx 情報' }, desc: { en: 'Provisional / upgrade', zh: '协议切换与处理中', ja: '処理中・切替' }, icon: Info, color: 'blue' },
  { id: '2xx', label: { en: '2xx Success', zh: '2xx 请求成功', ja: '2xx 成功' }, desc: { en: 'Completed normally', zh: '正常完成与接收', ja: '正常完了' }, icon: CheckCircle2, color: 'emerald' },
  { id: '3xx', label: { en: '3xx Redirect', zh: '3xx 重定向', ja: '3xx リダイレクト' }, desc: { en: 'Moved or cached', zh: '资源转移或缓存', ja: '転送・キャッシュ' }, icon: ArrowRightCircle, color: 'amber' },
  { id: '4xx', label: { en: '4xx Client Error', zh: '4xx 客户端异常', ja: '4xx クライアント' }, desc: { en: 'Bad request / auth', zh: '参数、认证或不存在', ja: '要求・認証エラー' }, icon: AlertTriangle, color: 'orange' },
  { id: '5xx', label: { en: '5xx Server Error', zh: '5xx 服务端异常', ja: '5xx サーバー' }, desc: { en: 'Server / gateway issue', zh: '服务器故障或网关错误', ja: '障害・ゲートウェイ' }, icon: XCircle, color: 'rose' },
] as const;

const QUICK_CODES = [200, 201, 204, 301, 302, 304, 400, 401, 403, 404, 429, 500, 502, 503, 504];

export const HttpStatusTool: React.FC = () => {
  const { showToast, tr, locale } = useApp();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | '1xx' | '2xx' | '3xx' | '4xx' | '5xx'>('all');
  const [copiedCode, setCopiedCode] = useState<number | null>(null);

  const statusCodes = useMemo(() => getStatusCodes(locale), [locale]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: statusCodes.length };
    for (const item of statusCodes) {
      counts[item.category] = (counts[item.category] || 0) + 1;
    }
    return counts;
  }, [statusCodes]);

  const filteredCodes = useMemo(() => {
    return statusCodes.filter((item: HttpStatusCodeItem) => {
      const matchesCat = categoryFilter === 'all' || item.category === categoryFilter;
      const searchLower = search.toLowerCase().trim();
      if (!searchLower) return matchesCat;
      const matchesSearch =
        item.code.toString().includes(searchLower) ||
        item.phrase.toLowerCase().includes(searchLower) ||
        item.meaning.toLowerCase().includes(searchLower) ||
        item.solution.toLowerCase().includes(searchLower);
      return matchesCat && matchesSearch;
    });
  }, [categoryFilter, search, statusCodes]);

  const getBadgeStyle = (category: string) => {
    switch (category) {
      case '1xx':
        return 'bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-900';
      case '2xx':
        return 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900';
      case '3xx':
        return 'bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-900';
      case '4xx':
        return 'bg-orange-100 dark:bg-orange-950/80 text-orange-700 dark:text-orange-300 border-orange-200 dark:border-orange-900';
      case '5xx':
        return 'bg-rose-100 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-900';
      default:
        return 'bg-slate-100 text-slate-700';
    }
  };

  const handleCopy = async (code: number, phrase: string) => {
    const ok = await copyTextToClipboard(`${code} ${phrase}`);
    if (ok) {
      setCopiedCode(code);
      showToast(tr(`Copied ${code} ${phrase}`, `已复制 ${code} ${phrase}`, `${code} ${phrase} をコピーしました`));
      setTimeout(() => setCopiedCode(null), 1800);
    } else {
      showToast(tr('Copy failed, please copy manually', '复制失败，请手动复制', 'コピーに失敗しました。手動でコピーしてください'), 'error');
    }
  };

  const activeCategory = CATEGORY_META.find((c) => c.id === categoryFilter);

  return (
    <ToolLayout
      tool={toolMeta}
      onClear={() => {
        setSearch('');
        setCategoryFilter('all');
      }}
      statusBar={
        <div className="flex items-center gap-4 flex-wrap text-xs">
          <span>{tr('Total codes:', '标准状态码库:', '総ステータス数:')} {statusCodes.length}</span>
          <span>{tr('Filtered:', '当前筛选结果:', '表示件数:')} {filteredCodes.length}</span>
          <span>{tr('Category:', '分类模式:', 'カテゴリ:')} {activeCategory ? tr(activeCategory.label.en, activeCategory.label.zh, activeCategory.label.ja) : ''}</span>
        </div>
      }
    >
      <div className="flex flex-col h-full gap-3.5">
        {/* Compact & Solid Filter Header */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5 shadow-2xs space-y-3 shrink-0">
          {/* Top row: Search input + Quick high-frequency chips */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={tr('Search code (e.g. 404, 502) or keyword (gateway, redirect, auth)...', '搜索状态码 (如 404, 502) 或关键词 (Gateway, 重定向, 鉴权, 超时)...', 'コード (404, 502) またはキーワードで検索...')}
                className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-[var(--primary)] text-slate-900 dark:text-white placeholder-slate-400 tracking-wide transition-[transform,background-color,border-color,color,box-shadow,opacity]"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Quick frequent shortcuts */}
            <div className="flex items-center gap-1 overflow-x-auto py-0.5 max-w-full text-xs shrink-0">
              <span className="text-[11px] font-semibold text-slate-400 shrink-0 mr-1 flex items-center gap-1">
                <Filter className="w-3 h-3 text-[var(--primary)]" />
                {tr('Common:', '高频直达:', 'よく使う:')}
              </span>
              {QUICK_CODES.map((c) => (
                <button
                  key={c}
                  onClick={() => {
                    setCategoryFilter('all');
                    setSearch(String(c));
                  }}
                  className={`px-2 py-1 rounded-md font-mono text-[11px] font-medium transition-[transform,background-color,border-color,color,box-shadow,opacity] shrink-0 cursor-pointer ${
                    search === String(c)
                      ? 'bg-[var(--primary)] text-white font-bold shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-[rgba(var(--primary-rgb),0.1)] hover:text-[var(--primary)]'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* Category Tabs: Grid filled layout without empty voids */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {CATEGORY_META.map((cat) => {
              const active = categoryFilter === cat.id;
              const count = categoryCounts[cat.id] || 0;
              const Icon = cat.icon;

              return (
                <button
                  key={cat.id}
                  onClick={() => setCategoryFilter(cat.id as any)}
                  className={`p-2 rounded-xl text-left border transition-[transform,background-color,border-color,color,box-shadow,opacity] flex items-center gap-2.5 cursor-pointer ${
                    active
                      ? 'bg-[rgba(var(--primary-rgb),0.1)] border-[var(--primary)] text-slate-900 dark:text-slate-100 shadow-2xs'
                      : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className={`p-1.5 rounded-lg shrink-0 ${active ? 'bg-[var(--primary)] text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-300'}`}>
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-bold truncate">{tr(cat.label.en, cat.label.zh, cat.label.ja)}</span>
                      <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-slate-200/70 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                        {count}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-400 dark:text-slate-400 truncate mt-0.5">
                      {tr(cat.desc.en, cat.desc.zh, cat.desc.ja)}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Status Codes Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 flex-1 min-h-0 overflow-y-auto pr-1">
          {filteredCodes.length === 0 ? (
            <div className="col-span-full p-12 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
              <div className="text-slate-400 text-sm">
                {tr(`No HTTP status codes matched "${search}"`, `未匹配到符合 "${search}" 的 HTTP 状态码`, `"${search}" に一致するステータスコードはありません`)}
              </div>
              <button
                onClick={() => {
                  setSearch('');
                  setCategoryFilter('all');
                }}
                className="mt-3 px-3.5 py-1.5 rounded-lg text-xs bg-[var(--primary)] text-white font-medium hover:opacity-90"
              >
                {tr('Reset filters', '重置搜索与分类', 'フィルタをリセット')}
              </button>
            </div>
          ) : (
            filteredCodes.map((item: HttpStatusCodeItem) => {
              const isCopied = copiedCode === item.code;
              return (
                <div
                  key={item.code}
                  className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs hover:border-[rgba(var(--primary-rgb),0.5)] hover:shadow-xs transition-[transform,background-color,border-color,color,box-shadow,opacity] flex flex-col justify-between gap-3 text-xs group"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`font-mono text-base font-black px-2.5 py-0.5 rounded-lg border ${getBadgeStyle(
                            item.category
                          )}`}
                        >
                          {item.code}
                        </span>
                        <span className="font-bold text-slate-800 dark:text-slate-100 font-mono text-sm tracking-tight">
                          {item.phrase}
                        </span>
                      </div>
                      <button
                        onClick={() => handleCopy(item.code, item.phrase)}
                        className={`p-1.5 rounded-lg transition-[transform,background-color,border-color,color,box-shadow,opacity] cursor-pointer ${
                          isCopied
                            ? 'bg-[rgba(var(--primary-rgb),0.12)] text-[var(--primary)]'
                            : 'text-slate-400 hover:text-[var(--primary)] hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                        title={tr('Copy code and phrase', '复制状态码与短语', 'コードと語句をコピー')}
                      >
                        {isCopied ? <Check className="w-3.5 h-3.5 text-[var(--primary)]" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>

                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                      {item.meaning}
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                    <span className="font-bold text-slate-700 dark:text-slate-300 block mb-0.5">
                      {tr('Troubleshooting:', '核心排查与调试建议:', 'トラブルシューティング:')}
                    </span>
                    {item.solution}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </ToolLayout>
  );
};
