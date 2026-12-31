import type { Locale } from '../../../i18n';

export interface HttpStatusCodeItem {
  code: number;
  phrase: string;
  category: '1xx' | '2xx' | '3xx' | '4xx' | '5xx';
  meaning: string;
  solution: string;
}

interface LocalizedStatusEntry {
  code: number;
  phrase: string;
  category: '1xx' | '2xx' | '3xx' | '4xx' | '5xx';
  meaning: Record<Locale, string>;
  solution: Record<Locale, string>;
}

const RAW_STATUS_CODES: LocalizedStatusEntry[] = [
  {
    code: 100,
    phrase: 'Continue',
    category: '1xx',
    meaning: {
      en: 'Initial request received; the client should proceed with sending the request body.',
      zh: '客户端应继续其请求。表明目前为止一切正常，客户端应继续请求或在请求已完成时忽略响应。',
      ja: '初期リクエストを受理しました。クライアントはリクエストボディの送信を続けてください。',
    },
    solution: {
      en: 'Send Expect: 100-continue before large uploads and send the payload after receiving 100.',
      zh: '在发送大请求体前发送 Expect: 100-continue 并在收到 100 后继续发送请求主体。',
      ja: '大きなボディを送る前に Expect: 100-continue を送り、100 受信後に本文を送信します。',
    },
  },
  {
    code: 101,
    phrase: 'Switching Protocols',
    category: '1xx',
    meaning: {
      en: 'The server agrees to switch protocols as requested via the Upgrade header (e.g. WebSocket).',
      zh: '服务器同意按照客户端 Upgrade 请求头切换到更高版本的协议（如 WebSocket）。',
      ja: 'Upgrade ヘッダーに従ってサーバーがプロトコルを切り替えます（例: WebSocket）。',
    },
    solution: {
      en: 'Normal upgrade flow. Ensure the client completes the handshake and keeps the connection alive.',
      zh: '正常协议升级行为，确保客户端支持握手升级并维持持久连接。',
      ja: '正常なアップグレードです。ハンドシェイク完了と接続維持を確認してください。',
    },
  },
  {
    code: 102,
    phrase: 'Processing',
    category: '1xx',
    meaning: {
      en: 'WebDAV only. The server has received and is processing the request, with no response yet.',
      zh: 'WebDAV 专用。服务器已收到并正在处理请求，但目前尚无可用响应。',
      ja: 'WebDAV 専用。リクエストを受理し処理中ですが、まだ応答はありません。',
    },
    solution: {
      en: 'Wait for the final response instead of retrying the request.',
      zh: '客户端应保持等待，无需重复发起重试。',
      ja: '再試行せず、最終応答を待機してください。',
    },
  },
  {
    code: 103,
    phrase: 'Early Hints',
    category: '1xx',
    meaning: {
      en: 'Returns preliminary headers (such as preload Link tags) before the main HTTP response.',
      zh: '用于在主 HTTP 消息之前返回一些响应头（如预加载 Link 标签），提升页面渲染性能。',
      ja: 'メイン応答の前にプリロード用の Link ヘッダーなどを先行返却します。',
    },
    solution: {
      en: 'Use Link rel="preload" to start fetching critical CSS or JavaScript earlier.',
      zh: '前端可利用 Link rel="preload" 提前预加载关键 CSS 或 JavaScript 资源。',
      ja: 'Link rel="preload" を活用して重要な CSS/JS の読み込みを早めます。',
    },
  },
  {
    code: 200,
    phrase: 'OK',
    category: '2xx',
    meaning: {
      en: 'The request succeeded. Response payload depends on the HTTP method used.',
      zh: '请求已成功处理。响应的内容取决于请求所使用的方法（如 GET 返回资源，POST 返回执行结果）。',
      ja: 'リクエストは正常に処理されました。応答内容は HTTP メソッドにより異なります。',
    },
    solution: {
      en: 'No action needed.',
      zh: '正常状态。',
      ja: '正常なステータスです。',
    },
  },
  {
    code: 201,
    phrase: 'Created',
    category: '2xx',
    meaning: {
      en: 'The request succeeded and created a new resource, typically after POST or PUT.',
      zh: '请求已经成功，并因此创建了一个新的资源。通常在 POST 或部分 PUT 请求后返回。',
      ja: 'リクエストが成功し、新しいリソースが作成されました（主に POST/PUT）。',
    },
    solution: {
      en: 'Read the Location header if present for the URI of the newly created resource.',
      zh: '通常在 Location 响应头中携带新建资源的 URI，客户端可根据需要进行导航或展示。',
      ja: 'Location ヘッダーに作成されたリソースの URI が返る場合があります。',
    },
  },
  {
    code: 202,
    phrase: 'Accepted',
    category: '2xx',
    meaning: {
      en: 'Request accepted for async processing, not yet completed.',
      zh: '服务器已接受请求，但尚未处理完成。适用于异步批处理或队列任务。',
      ja: 'リクエストは受理されましたが、処理は未完了です（非同期ジョブなど）。',
    },
    solution: {
      en: 'Track the job ID and poll or listen via WebSocket for final status.',
      zh: '记录任务 ID，客户端通常通过轮询或 WebSocket 获取异步处理进度与最终结果。',
      ja: 'ジョブ ID を記録し、ポーリングや WebSocket で完了状態を取得してください。',
    },
  },
  {
    code: 204,
    phrase: 'No Content',
    category: '2xx',
    meaning: {
      en: 'The server succeeded and intentionally returns no response body (common for DELETE).',
      zh: '服务器成功处理了请求，但不需要返回任何实体内容（如 DELETE 操作成功）。',
      ja: '処理は成功しましたが、返すボディはありません（DELETE など）。',
    },
    solution: {
      en: 'Avoid parsing JSON on 204 responses; update client state directly.',
      zh: '客户端无需更新当前页面文档视图，直接更新本地状态即可。',
      ja: 'JSON パースを行わず、クライアント状態を直接更新してください。',
    },
  },
  {
    code: 206,
    phrase: 'Partial Content',
    category: '2xx',
    meaning: {
      en: 'Returned only part of the resource due to a Range header (e.g. media streaming or resumed downloads).',
      zh: '服务器已成功处理了部分 GET 请求。常见于音视频断点续传或文件分片下载。',
      ja: 'Range ヘッダーに基づきリソースの一部を返却しました（動画再生・再開ダウンロード等）。',
    },
    solution: {
      en: 'Inspect Content-Range and Range headers to assemble chunks correctly.',
      zh: '检查 Content-Range 与 Range 标头以处理多线程分片下载拼接。',
      ja: 'Content-Range と Range ヘッダーを確認してチャンクを正しく結合してください。',
    },
  },
  {
    code: 301,
    phrase: 'Moved Permanently',
    category: '3xx',
    meaning: {
      en: 'The resource has permanently moved to the URI in the Location header.',
      zh: '永久重定向。请求的资源已被永久分配了新的 URI，未来的引用应使用响应中给出的 Location。',
      ja: '恒久的なリダイレクト。リソースは Location ヘッダーの新しい URI に移動しました。',
    },
    solution: {
      en: 'Update bookmarks and permanent API links to the new Location URI.',
      zh: '搜索引擎会自动转移权重，客户端与爬虫应更新书签和引用的永久链接。',
      ja: 'ブックマークや参照リンクを新しい Location URI に更新してください。',
    },
  },
  {
    code: 302,
    phrase: 'Found',
    category: '3xx',
    meaning: {
      en: 'Temporary redirect; future requests should still target the original URI.',
      zh: '临时重定向。请求的资源临时从不同的 URI 响应，客户端应继续使用原 URI 发起后续请求。',
      ja: '一時的なリダイレクト。次回以降も元の URI を使用してください。',
    },
    solution: {
      en: 'Follow the Location header. Prefer 307 when preserving POST method matters.',
      zh: '检查 Location 响应头以跟踪临时跳转，注意部分历史客户端会将 POST 错误转为 GET。',
      ja: 'Location を追従します。POST メソッドを維持したい場合は 307 を推奨します。',
    },
  },
  {
    code: 304,
    phrase: 'Not Modified',
    category: '3xx',
    meaning: {
      en: 'Conditional cache hit. The cached copy is still valid and no body is resent.',
      zh: '协商缓存生效。资源自上次请求后未发生修改，客户端可以直接读取本地浏览器缓存。',
      ja: 'キャッシュが有効です。変更がないためボディは再送信されません。',
    },
    solution: {
      en: 'Use the cached asset together with ETag / If-None-Match or If-Modified-Since.',
      zh: '无需下载新资源主体，配合 If-None-Match (ETag) 或 If-Modified-Since 极大提升加载速度。',
      ja: 'ETag / If-None-Match や If-Modified-Since と併用してキャッシュを利用します。',
    },
  },
  {
    code: 307,
    phrase: 'Temporary Redirect',
    category: '3xx',
    meaning: {
      en: 'Temporary redirect that strictly preserves HTTP method and request body.',
      zh: '临时重定向。与 302 类似，但严格保证请求方法（如 POST）和请求体在重定向时不得被篡改。',
      ja: 'HTTP メソッドとボディを変更せずに一時リダイレクトします。',
    },
    solution: {
      en: 'Recommended over 302 for modern REST APIs when method preservation is required.',
      zh: '现代 RESTful API 推荐代替 302 使用，客户端自动保留原始 HTTP Method 跳转。',
      ja: 'メソッド保持が必要な REST API では 302 の代わりに使用します。',
    },
  },
  {
    code: 308,
    phrase: 'Permanent Redirect',
    category: '3xx',
    meaning: {
      en: 'Permanent redirect that strictly preserves HTTP method and request body.',
      zh: '永久重定向。与 301 类似，但严格保证请求方法与请求体不得改变。',
      ja: 'HTTP メソッドとボディを変更せずに恒久リダイレクトします。',
    },
    solution: {
      en: 'Update client endpoints while preserving POST/PUT payloads during migration.',
      zh: '确保 HTTP POST 资源永久迁移时数据原样转发到新目标地址。',
      ja: '移行期間中も POST/PUT データを維持したまま新アドレスへ転送できます。',
    },
  },
  {
    code: 400,
    phrase: 'Bad Request',
    category: '4xx',
    meaning: {
      en: 'Malformed request syntax, missing required fields, or invalid JSON payload.',
      zh: '客户端请求存在语法错误、缺少必填参数或数据格式无法解析（如 JSON 格式损坏）。',
      ja: '構文エラー、必須パラメータ不足、または不正な JSON ペイロードです。',
    },
    solution: {
      en: 'Inspect request payload, query parameters, Content-Type header, and validation errors.',
      zh: '检查 Request Payload、Query 格式、Content-Type 与后端校验报错信息。',
      ja: 'ペイロード、クエリパラメータ、Content-Type、バリデーションエラーを確認してください。',
    },
  },
  {
    code: 401,
    phrase: 'Unauthorized',
    category: '4xx',
    meaning: {
      en: 'Authentication is required (missing or expired Bearer token/session).',
      zh: '未授权。当前请求需要用户身份验证（缺少 Bearer Token 或 Token 已过期失效）。',
      ja: '認証が必要です（トークン未指定または期限切れ）。',
    },
    solution: {
      en: 'Prompt re-login or refresh the access token before retrying.',
      zh: '提示用户重新登录或通过 Refresh Token 刷新认证凭据后重试。',
      ja: '再ログインを促すか、Refresh Token で認証情報を更新してください。',
    },
  },
  {
    code: 403,
    phrase: 'Forbidden',
    category: '4xx',
    meaning: {
      en: 'The server understood the request but refuses to authorize access.',
      zh: '禁止访问。服务器理解请求客户端的身份，但拒绝授权访问该资源（权限不足或 IP 封锁）。',
      ja: 'アクセス権限がありません（ロール不足または IP 制限等）。',
    },
    solution: {
      en: 'Verify user roles, RBAC permissions, CORS rules, or IP allowlists.',
      zh: '检查用户角色与 RBAC 权限配置，确认是否具备操作目标资源的权限。',
      ja: 'ユーザーロール、RBAC 権限、CORS、IP 許可リストを確認してください。',
    },
  },
  {
    code: 404,
    phrase: 'Not Found',
    category: '4xx',
    meaning: {
      en: 'The requested URI could not be found on the server.',
      zh: '未找到资源。服务器无法找到请求的 URI 资源，或路由未正确映射。',
      ja: '指定された URI のリソースが見つかりません。',
    },
    solution: {
      en: 'Double-check the URL path, HTTP method, base path, and route registration.',
      zh: '核对 API 接口 URL、请求路径拼写以及后端路由是否正确注册。',
      ja: 'URL パス、HTTP メソッド、ルーティング設定を確認してください。',
    },
  },
  {
    code: 405,
    phrase: 'Method Not Allowed',
    category: '4xx',
    meaning: {
      en: 'The HTTP method is not supported for this endpoint (e.g. GET instead of POST).',
      zh: '方法不允许。请求行中指定的请求方法不能用于请求相应的资源（如只允许 POST 却发送了 GET）。',
      ja: 'このエンドポイントでは指定された HTTP メソッドは許可されていません。',
    },
    solution: {
      en: 'Check the Allow response header and retry with a supported method.',
      zh: '检查响应头 Allow 字段，使用允许的 HTTP 方法重新发起请求。',
      ja: 'Allow レスポンスヘッダーを確認し、許可されたメソッドで再送信してください。',
    },
  },
  {
    code: 408,
    phrase: 'Request Timeout',
    category: '4xx',
    meaning: {
      en: 'The server timed out waiting for the client to finish sending the request.',
      zh: '请求超时。服务器在等待客户端发送请求时超时，客户端未在服务器准备等待的时间内完成请求。',
      ja: 'リクエスト受信待ちでサーバーがタイムアウトしました。',
    },
    solution: {
      en: 'Check network stability, increase timeout thresholds, or chunk large uploads.',
      zh: '检查客户端网络连接稳定性，适当调大超时阈值或简化大文件上传。',
      ja: '通信状況を確認し、タイムアウト延長またはアップロード分割を検討してください。',
    },
  },
  {
    code: 409,
    phrase: 'Conflict',
    category: '4xx',
    meaning: {
      en: 'The request conflicts with the current state of the resource (e.g. duplicate key or version lock).',
      zh: '状态冲突。请求与当前资源的当前状态发生冲突，常见于版本并发乐观锁冲突或重复唯一索引。',
      ja: '現在のリソース状態と競合しています（重複キーや楽観ロック等）。',
    },
    solution: {
      en: 'Fetch the latest resource state, resolve conflicts, and resubmit.',
      zh: '重新获取资源的最新状态，合并修改后重新提交。',
      ja: '最新のリソース状態を取得し、変更をマージしてから再送信してください。',
    },
  },
  {
    code: 413,
    phrase: 'Payload Too Large',
    category: '4xx',
    meaning: {
      en: 'The request payload exceeds the server size limit.',
      zh: '请求实体过大。客户端提交的数据量超过了服务器能够或愿意处理的最大限制。',
      ja: 'リクエストボディがサーバーの上限サイズを超えています。',
    },
    solution: {
      en: 'Raise proxy limits (e.g. Nginx client_max_body_size) or compress/chunk uploads.',
      zh: '调大反向代理（如 Nginx client_max_body_size）限制，或在前端对图片/文件进行压缩切片。',
      ja: 'プロキシ上限（Nginx client_max_body_size）を引き上げるか、圧縮・分割送信してください。',
    },
  },
  {
    code: 415,
    phrase: 'Unsupported Media Type',
    category: '4xx',
    meaning: {
      en: 'The request payload media format is not supported by the server.',
      zh: '不支持的媒体类型。请求的有效负载格式不受服务器或被请求资源支持。',
      ja: 'リクエストのメディアタイプはサーバーでサポートされていません。',
    },
    solution: {
      en: 'Verify the Content-Type header (e.g. change text/plain to application/json).',
      zh: '核查 Content-Type 请求头，如将 text/plain 更正为 application/json。',
      ja: 'Content-Type ヘッダーを確認してください（例: text/plain → application/json）。',
    },
  },
  {
    code: 422,
    phrase: 'Unprocessable Entity',
    category: '4xx',
    meaning: {
      en: 'Request syntax is valid, but semantic/business validation failed.',
      zh: '不可处理的实体。请求格式正确，但语义存在业务逻辑错误（常见于表单输入字段验证失败）。',
      ja: '構文は正しいですが、業務バリデーションエラーが発生しました。',
    },
    solution: {
      en: 'Inspect detailed field-level errors returned in the response body.',
      zh: '解析后端响应返回的详细字段验证校验错误，提示用户更正表单。',
      ja: 'レスポンスのフィールド単位のエラー内容を確認し、入力を修正してください。',
    },
  },
  {
    code: 429,
    phrase: 'Too Many Requests',
    category: '4xx',
    meaning: {
      en: 'Rate limit exceeded. Too many requests sent in a given time window.',
      zh: '请求过多（限流）。用户在给定的时间内发送了过多请求（Rate Limit）。',
      ja: 'レート制限を超過しました（短時間にリクエストが多すぎます）。',
    },
    solution: {
      en: 'Respect the Retry-After header and add client-side throttling or exponential backoff.',
      zh: '检查 Retry-After 响应头，等待指示的时间后再发起下一次请求，并在前端做防抖节流。',
      ja: 'Retry-After ヘッダーに従って待機し、スロットリングや指数バックオフを導入してください。',
    },
  },
  {
    code: 500,
    phrase: 'Internal Server Error',
    category: '5xx',
    meaning: {
      en: 'Unexpected server error prevented fulfilling the request.',
      zh: '服务器内部错误。服务器遇到了不知道如何处理的意外情况，导致无法完成请求。',
      ja: 'サーバー内部で予期しないエラーが発生しました。',
    },
    solution: {
      en: 'Check backend logs, stack traces, unhandled exceptions, or database pool exhaustion.',
      zh: '检查后端运行日志、堆栈跟踪（Stack Trace）、未捕获的全局异常或数据库连接池耗尽。',
      ja: 'サーバーログ、スタックトレース、未捕捉例外、DB 接続プールを確認してください。',
    },
  },
  {
    code: 501,
    phrase: 'Not Implemented',
    category: '5xx',
    meaning: {
      en: 'The server does not support the functionality required to fulfill the request.',
      zh: '功能未实现。服务器不支持完成请求所需的功能。',
      ja: 'リクエストを処理する機能がサーバーに実装されていません。',
    },
    solution: {
      en: 'Confirm whether the HTTP method or feature is supported by this server version.',
      zh: '确认请求的 HTTP 协议或方法是否被当前服务端实现所支持。',
      ja: 'このサーバーバージョンが対象メソッドや機能に対応しているか確認してください。',
    },
  },
  {
    code: 502,
    phrase: 'Bad Gateway',
    category: '5xx',
    meaning: {
      en: 'Gateway or reverse proxy received an invalid response from upstream.',
      zh: '错误网关。作为网关或反向代理的服务器，从上游服务器接收到了无效的响应。',
      ja: 'ゲートウェイまたはプロキシが上流サーバーから無効な応答を受け取りました。',
    },
    solution: {
      en: 'Verify upstream process health and port bindings behind Nginx/Traefik.',
      zh: '检查反向代理（Nginx/Traefik）与后端应用服务（Node.js/Java/Go）之间的端口连接与进程存活。',
      ja: 'Nginx/Traefik とバックエンドプロセス間の接続・ポート設定・稼働状況を確認してください。',
    },
  },
  {
    code: 503,
    phrase: 'Service Unavailable',
    category: '5xx',
    meaning: {
      en: 'Server is temporarily unable to handle requests due to overload or maintenance.',
      zh: '服务不可用。服务器目前无法使用（因为过载或停机维护）。这通常是临时的状态。',
      ja: '過負荷またはメンテナンスにより一時的に利用できません。',
    },
    solution: {
      en: 'Monitor CPU/memory load, autoscale instances, or wait for maintenance to finish.',
      zh: '检查服务器 CPU/内存资源利用率，实施自动扩缩容，或等待服务维护完毕。',
      ja: 'CPU/メモリ使用率の確認、オートスケール、またはメンテナンス終了待ちを行ってください。',
    },
  },
  {
    code: 504,
    phrase: 'Gateway Timeout',
    category: '5xx',
    meaning: {
      en: 'Gateway or proxy did not receive a timely response from the upstream server.',
      zh: '网关超时。作为网关或代理的服务器未及时从上游服务器收到响应。',
      ja: '上流サーバーからの応答がタイムアウトしました。',
    },
    solution: {
      en: 'Optimize slow queries, move long jobs to async queues, or raise proxy_read_timeout.',
      zh: '优化慢 SQL、长任务异步化，或适当调大代理服务器（如 proxy_read_timeout）超时时长。',
      ja: 'スロークエリ改善、非同期化、または proxy_read_timeout の延長を検討してください。',
    },
  },
];

export function getStatusCodes(locale: Locale = 'en'): HttpStatusCodeItem[] {
  return RAW_STATUS_CODES.map((item) => ({
    code: item.code,
    phrase: item.phrase,
    category: item.category,
    meaning: item.meaning[locale] || item.meaning.en,
    solution: item.solution[locale] || item.solution.en,
  }));
}

export const STATUS_CODES: HttpStatusCodeItem[] = getStatusCodes('en');
