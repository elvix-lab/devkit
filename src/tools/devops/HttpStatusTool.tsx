import React, { useState, useMemo } from 'react';
import { ToolLayout } from '../../components/common/ToolLayout';
import { TOOLS_LIST } from '../registry';
import { useApp } from '../../context/AppContext';
import { Search, Copy, Check, Filter, Layers, CheckCircle2, AlertTriangle, XCircle, ArrowRightCircle, Info } from 'lucide-react';
import { STATUS_CODES, HttpStatusCodeItem } from './http/statusCodes';

const toolMeta = TOOLS_LIST.find((t) => t.id === 'http-status')!;

const CATEGORY_META = [
  { id: 'all', label: '全部状态码', desc: '全量标准', icon: Layers, color: 'slate' },
  { id: '1xx', label: '1xx 信息响应', desc: '协议切换与处理中', icon: Info, color: 'blue' },
  { id: '2xx', label: '2xx 请求成功', desc: '正常完成与接收', icon: CheckCircle2, color: 'emerald' },
  { id: '3xx', label: '3xx 重定向', desc: '资源转移或缓存', icon: ArrowRightCircle, color: 'amber' },
  { id: '4xx', label: '4xx 客户端异常', desc: '参数、认证或不存在', icon: AlertTriangle, color: 'orange' },
  { id: '5xx', label: '5xx 服务端异常', desc: '服务器故障或网关错误', icon: XCircle, color: 'rose' },
] as const;

const QUICK_CODES = [200, 201, 204, 301, 302, 304, 400, 401, 403, 404, 429, 500, 502, 503, 504];

export const HttpStatusTool: React.FC = () => {
  const { showToast } = useApp();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | '1xx' | '2xx' | '3xx' | '4xx' | '5xx'>('all');
  const [copiedCode, setCopiedCode] = useState<number | null>(null);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: STATUS_CODES.length };
    for (const item of STATUS_CODES) {
      counts[item.category] = (counts[item.category] || 0) + 1;
    }
    return counts;
  }, []);

  const filteredCodes = useMemo(() => {
    return STATUS_CODES.filter((item: HttpStatusCodeItem) => {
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
  }, [categoryFilter, search]);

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

  const handleCopy = (code: number, phrase: string) => {
    navigator.clipboard.writeText(`${code} ${phrase}`);
    setCopiedCode(code);
    showToast(`已复制 ${code} ${phrase}`);
    setTimeout(() => setCopiedCode(null), 1800);
  };

  return (
    <ToolLayout
      tool={toolMeta}
      onClear={() => {
        setSearch('');
        setCategoryFilter('all');
      }}
      statusBar={
        <div className="flex items-center gap-4 flex-wrap text-xs">
          <span>标准状态码库: {STATUS_CODES.length} 个</span>
          <span>当前筛选结果: {filteredCodes.length} 个</span>
          <span>分类模式: {CATEGORY_META.find((c) => c.id === categoryFilter)?.label}</span>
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
                placeholder="搜索状态码 (如 404, 502) 或关键词 (Gateway, 重定向, 鉴权, 超时)..."
                className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-emerald-500 text-slate-900 dark:text-white placeholder-slate-400 tracking-wide transition-[transform,background-color,border-color,color,box-shadow,opacity]"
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
                <Filter className="w-3 h-3 text-emerald-500" />
                高频直达:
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
                      ? 'bg-emerald-500 text-white font-bold shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 hover:text-emerald-600'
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
                      ? 'bg-emerald-500/10 border-emerald-500 dark:border-emerald-400 text-emerald-900 dark:text-emerald-200 shadow-2xs'
                      : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className={`p-1.5 rounded-lg shrink-0 ${active ? 'bg-emerald-500 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-300'}`}>
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-bold truncate">{cat.label}</span>
                      <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-slate-200/70 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                        {count}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-400 dark:text-slate-400 truncate mt-0.5">
                      {cat.desc}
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
              <div className="text-slate-400 text-sm">未匹配到符合 "{search}" 的 HTTP 状态码</div>
              <button
                onClick={() => {
                  setSearch('');
                  setCategoryFilter('all');
                }}
                className="mt-3 px-3.5 py-1.5 rounded-lg text-xs bg-emerald-500 text-white font-medium hover:bg-emerald-600"
              >
                重置搜索与分类
              </button>
            </div>
          ) : (
            filteredCodes.map((item: HttpStatusCodeItem) => {
              const isCopied = copiedCode === item.code;
              return (
                <div
                  key={item.code}
                  className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs hover:border-emerald-500/60 hover:shadow-xs transition-[transform,background-color,border-color,color,box-shadow,opacity] flex flex-col justify-between gap-3 text-xs group"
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
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600'
                            : 'text-slate-400 hover:text-emerald-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                        title="复制状态码与短语"
                      >
                        {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>

                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                      {item.meaning}
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                    <span className="font-bold text-slate-700 dark:text-slate-300 block mb-0.5">
                      💡 核心排查与调试建议:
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
