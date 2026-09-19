import React, { useState } from 'react';
import { ToolLayout } from '../../components/common/ToolLayout';
import { TOOLS_LIST } from '../registry';
import { useApp } from '../../context/AppContext';
import { Search, Copy, CheckCircle2, AlertTriangle, XCircle, Info, ArrowRight } from 'lucide-react';

const toolMeta = TOOLS_LIST.find((t) => t.id === 'http-status')!;

interface StatusCode {
  code: number;
  phrase: string;
  category: '1xx' | '2xx' | '3xx' | '4xx' | '5xx';
  meaning: string;
  solution: string;
}

const STATUS_CODES: StatusCode[] = [
  // 1xx
  { code: 100, phrase: 'Continue', category: '1xx', meaning: '客户端应继续其请求。', solution: '通用握手状态，等待服务器确认继续上传数据。' },
  { code: 101, phrase: 'Switching Protocols', category: '1xx', meaning: '服务器同意按照客户端请求切换协议 (例如升级到 WebSocket)。', solution: '检查 WebSocket 连接握手或 HTTP/2 协议升级。' },
  // 2xx
  { code: 200, phrase: 'OK', category: '2xx', meaning: '请求已成功处理，通常返回目标资源或响应体。', solution: '业务一切正常。' },
  { code: 201, phrase: 'Created', category: '2xx', meaning: '请求成功并且服务器创建了新资源 (如 POST 创建用户或文章)。', solution: '常用于 RESTful POST 响应，Location 头通常包含新资源 URL。' },
  { code: 204, phrase: 'No Content', category: '2xx', meaning: '请求处理成功但无须返回响应实体内容 (如 DELETE 或 PUT 操作)。', solution: '前端无需刷新页面或解析 JSON，通常表示静默执行成功。' },
  { code: 206, phrase: 'Partial Content', category: '2xx', meaning: '服务器成功处理了部分 GET 请求 (支持 Range 断点续传/音视频分段播放)。', solution: '用于大文件分片下载、视频流式缓冲。' },
  // 3xx
  { code: 301, phrase: 'Moved Permanently', category: '3xx', meaning: '永久重定向。请求的资源已被永久移动到新位置。', solution: '搜索引擎会更新权重与收录地址，客户端应自动重定向至 Location 标头。' },
  { code: 302, phrase: 'Found (Temporary Redirect)', category: '3xx', meaning: '临时重定向。资源临时位于新地址。', solution: '客户端继续使用原始 URL 发起后续请求，常用于登录拦截重定向。' },
  { code: 304, phrase: 'Not Modified', category: '3xx', meaning: '资源未发生修改，直接使用客户端浏览器本地缓存。', solution: '协商缓存生效 (ETag / If-Modified-Since 匹配)。' },
  { code: 307, phrase: 'Temporary Redirect', category: '3xx', meaning: '临时重定向，严格要求客户端不得更改请求方法 (如 POST 保持 POST)。', solution: '比 302 更严谨规范的临时重定向。' },
  { code: 308, phrase: 'Permanent Redirect', category: '3xx', meaning: '永久重定向，严格要求客户端不得更改请求方法。', solution: '比 301 更严谨规范的永久重定向。' },
  // 4xx
  { code: 400, phrase: 'Bad Request', category: '4xx', meaning: '客户端请求语法错误、参数缺失或格式不符合服务器规范。', solution: '检查请求体 JSON 格式是否正确，必填 Query 或 Header 参数是否漏传。' },
  { code: 401, phrase: 'Unauthorized', category: '4xx', meaning: '请求要求身份验证，未提供 Authorization 头或凭据已过期/无效。', solution: '核对 Bearer Token、Cookie 或登录态，重新引导用户登录。' },
  { code: 403, phrase: 'Forbidden', category: '4xx', meaning: '服务器理解请求但拒绝执行，通常为权限不足 (RBAC 拦截)。', solution: '与 401 不同，用户身份有效但无该特定资源或接口的访问权限。' },
  { code: 404, phrase: 'Not Found', category: '4xx', meaning: '服务器找不到请求的路由或资源。', solution: '检查请求的 URL 路径、API 路由拼写、单页应用前端路由刷新配置。' },
  { code: 405, phrase: 'Method Not Allowed', category: '4xx', meaning: '请求方法 (GET/POST/PUT/DELETE) 不被当前端点支持。', solution: '检查端点是否仅支持 POST 但发起的是 GET 请求。' },
  { code: 408, phrase: 'Request Timeout', category: '4xx', meaning: '请求超时，服务器等待客户端请求完成等待时间过长。', solution: '排查网络延迟、客户端上传带宽过低或连接中断问题。' },
  { code: 409, phrase: 'Conflict', category: '4xx', meaning: '请求存在冲突，通常发生于多版本并发修改或唯一键重复写入。', solution: '检查数据库唯一索引冲突、乐观锁版本号版本冲突。' },
  { code: 413, phrase: 'Payload Too Large', category: '4xx', meaning: '请求体体积超出服务器限制 (如上传超大文件)。', solution: '调大 Nginx 的 client_max_body_size 或后端网关的 body limit。' },
  { code: 429, phrase: 'Too Many Requests', category: '4xx', meaning: '客户端发送了过多请求，触发了服务器限流策略 (Rate Limiting)。', solution: '检查 Retry-After 标头，降低并发请求频率或增加 API 配额。' },
  // 5xx
  { code: 500, phrase: 'Internal Server Error', category: '5xx', meaning: '服务器遇到了未处理的内部异常或代码崩溃。', solution: '查看后端服务端日志 (Log)，排查空指针、未捕获异常或数据库连接中断。' },
  { code: 502, phrase: 'Bad Gateway', category: '5xx', meaning: '网关或代理服务器从上游应用服务接收到了无效响应。', solution: 'Nginx 无法连通后端 Node.js / Java 进程，检查上游服务是否正常存活。' },
  { code: 503, phrase: 'Service Unavailable', category: '5xx', meaning: '服务器目前超载或停机维护，暂时无法处理请求。', solution: '通常伴随系统过载保护、维护重启，稍后重试或排查扩容配置。' },
  { code: 504, phrase: 'Gateway Timeout', category: '5xx', meaning: '充当网关或代理的服务器未及时从上游服务器收到响应。', solution: '后端处理慢查询、复杂计算耗时过长，调大 proxy_read_timeout 或优化慢 SQL。' },
];

export const HttpStatusTool: React.FC = () => {
  const { showToast } = useApp();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | '1xx' | '2xx' | '3xx' | '4xx' | '5xx'>('all');

  const filteredCodes = STATUS_CODES.filter((item) => {
    const matchesCat = categoryFilter === 'all' || item.category === categoryFilter;
    const matchesSearch =
      item.code.toString().includes(search) ||
      item.phrase.toLowerCase().includes(search.toLowerCase()) ||
      item.meaning.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const getBadgeStyle = (category: string) => {
    switch (category) {
      case '1xx':
        return 'bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-900';
      case '2xx':
        return 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900';
      case '3xx':
        return 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-900';
      case '4xx':
        return 'bg-orange-100 dark:bg-orange-950 text-orange-700 dark:text-orange-300 border-orange-200 dark:border-orange-900';
      case '5xx':
        return 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-900';
      default:
        return 'bg-slate-100 text-slate-700';
    }
  };

  const handleCopy = (code: number, phrase: string) => {
    navigator.clipboard.writeText(`${code} ${phrase}`);
    showToast(`已复制 ${code} ${phrase}`);
  };

  return (
    <ToolLayout
      tool={toolMeta}
      onClear={() => {
        setSearch('');
        setCategoryFilter('all');
      }}
      statusBar={
        <div className="flex items-center gap-4 flex-wrap">
          <span>总记录数: {STATUS_CODES.length} 个标准状态码</span>
          <span>当前筛选结果: {filteredCodes.length} 个</span>
        </div>
      }
    >
      <div className="flex flex-col h-full gap-4">
        {/* Search & Category Tabs */}
        <div className="flex items-center justify-between p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex-wrap gap-3">
          <div className="flex items-center gap-2 flex-1 min-w-[240px]">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="搜索状态码数字 (如 404, 502) 或关键词 (Gateway, 重定向)..."
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-900 dark:text-white placeholder-slate-400"
              />
            </div>
          </div>

          <div className="flex items-center gap-1 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs">
            {(['all', '1xx', '2xx', '3xx', '4xx', '5xx'] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-2.5 py-1 rounded-md font-medium transition-all ${
                  categoryFilter === cat
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                {cat === 'all' ? '全部' : cat.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Status Codes Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 flex-1 overflow-y-auto">
          {filteredCodes.map((item) => (
            <div
              key={item.code}
              className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm hover:border-emerald-500/50 transition-colors flex flex-col justify-between gap-3 text-xs"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`font-mono text-base font-extrabold px-2.5 py-0.5 rounded-lg border ${getBadgeStyle(
                        item.category
                      )}`}
                    >
                      {item.code}
                    </span>
                    <span className="font-semibold text-slate-800 dark:text-slate-100 font-mono">
                      {item.phrase}
                    </span>
                  </div>
                  <button
                    onClick={() => handleCopy(item.code, item.phrase)}
                    className="p-1 rounded text-slate-400 hover:text-emerald-500"
                    title="复制状态码"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>

                <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-2">
                  {item.meaning}
                </p>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-slate-700 dark:text-slate-300 block mb-0.5">
                  开发调试场景 / 排查建议:
                </span>
                {item.solution}
              </div>
            </div>
          ))}
        </div>
      </div>
    </ToolLayout>
  );
};
