export interface HttpStatusCodeItem {
  code: number;
  phrase: string;
  category: '1xx' | '2xx' | '3xx' | '4xx' | '5xx';
  meaning: string;
  solution: string;
}

export const STATUS_CODES: HttpStatusCodeItem[] = [
  // 1xx Informational
  {
    code: 100,
    phrase: 'Continue',
    category: '1xx',
    meaning: '客户端应继续其请求。表明目前为止一切正常，客户端应继续请求或在请求已完成时忽略响应。',
    solution: '在发送大请求体前发送 Expect: 100-continue 并在收到 100 后继续发送请求主体。',
  },
  {
    code: 101,
    phrase: 'Switching Protocols',
    category: '1xx',
    meaning: '服务器同意按照客户端 Upgrade 请求头切换到更高版本的协议（如 WebSocket）。',
    solution: '正常协议升级行为，确保客户端支持握手升级并维持持久连接。',
  },
  {
    code: 102,
    phrase: 'Processing',
    category: '1xx',
    meaning: 'WebDAV 专用。服务器已收到并正在处理请求，但目前尚无可用响应。',
    solution: '客户端应保持等待，无需重复发起重试。',
  },
  {
    code: 103,
    phrase: 'Early Hints',
    category: '1xx',
    meaning: '用于在主 HTTP 消息之前返回一些响应头（如预加载 Link 标签），提升页面渲染性能。',
    solution: '前端可利用 Link rel="preload" 提前预加载关键 CSS 或 JavaScript 资源。',
  },

  // 2xx Success
  {
    code: 200,
    phrase: 'OK',
    category: '2xx',
    meaning: '请求已成功处理。响应的内容取决于请求所使用的方法（如 GET 返回资源，POST 返回执行结果）。',
    solution: '正常状态。',
  },
  {
    code: 201,
    phrase: 'Created',
    category: '2xx',
    meaning: '请求已经成功，并因此创建了一个新的资源。通常在 POST 或部分 PUT 请求后返回。',
    solution: '通常在 Location 响应头中携带新建资源的 URI，客户端可根据需要进行导航或展示。',
  },
  {
    code: 202,
    phrase: 'Accepted',
    category: '2xx',
    meaning: '服务器已接受请求，但尚未处理完成。适用于异步批处理或队列任务。',
    solution: '记录任务 ID，客户端通常通过轮询或 WebSocket 获取异步处理进度与最终结果。',
  },
  {
    code: 204,
    phrase: 'No Content',
    category: '2xx',
    meaning: '服务器成功处理了请求，但不需要返回任何实体内容（如 DELETE 操作成功）。',
    solution: '客户端无需更新当前页面文档视图，直接更新本地状态即可。',
  },
  {
    code: 206,
    phrase: 'Partial Content',
    category: '2xx',
    meaning: '服务器已成功处理了部分 GET 请求。常见于视频音视频断点续传或文件分片分块下载。',
    solution: '检查 Content-Range 与 Range 标头以处理多线程分片下载拼接。',
  },

  // 3xx Redirection
  {
    code: 301,
    phrase: 'Moved Permanently',
    category: '3xx',
    meaning: '永久重定向。请求的资源已被永久分配了新的 URI，未来的引用应使用响应中给出的 Location。',
    solution: '搜索引擎会自动转移权重，客户端与爬虫应更新书签和引用的永久链接。',
  },
  {
    code: 302,
    phrase: 'Found',
    category: '3xx',
    meaning: '临时重定向。请求的资源临时从不同的 URI 响应，客户端应继续使用原 URI 发起后续请求。',
    solution: '检查 Location 响应头以跟踪临时跳转，注意部分历史客户端会将 POST 错误转为 GET。',
  },
  {
    code: 304,
    phrase: 'Not Modified',
    category: '3xx',
    meaning: '协商缓存生效。资源自上次请求后未发生修改，客户端可以直接读取本地浏览器缓存。',
    solution: '无需下载新资源主体，配合 If-None-Match (ETag) 或 If-Modified-Since 极大提升加载速度。',
  },
  {
    code: 307,
    phrase: 'Temporary Redirect',
    category: '3xx',
    meaning: '临时重定向。与 302 类似，但严格保证请求方法（如 POST）和请求体在重定向时不得被篡改。',
    solution: '现代 RESTful API 推荐代替 302 使用，客户端自动保留原始 HTTP Method 跳转。',
  },
  {
    code: 308,
    phrase: 'Permanent Redirect',
    category: '3xx',
    meaning: '永久重定向。与 301 类似，但严格保证请求方法与请求体不得改变。',
    solution: '确保 HTTP POST 资源永久迁移时数据原样转发到新目标地址。',
  },

  // 4xx Client Error
  {
    code: 400,
    phrase: 'Bad Request',
    category: '4xx',
    meaning: '客户端请求存在语法错误、缺少必填参数或数据格式无法解析（如 JSON 格式损坏）。',
    solution: '检查 Request Payload、Query 格式、Content-Type 与后端校验报错信息。',
  },
  {
    code: 401,
    phrase: 'Unauthorized',
    category: '4xx',
    meaning: '未授权。当前请求需要用户身份验证（缺少 Bearer Token 或 Token 已过期失效）。',
    solution: '提示用户重新登录或通过 Refresh Token 刷新认证凭据后重试。',
  },
  {
    code: 403,
    phrase: 'Forbidden',
    category: '4xx',
    meaning: '禁止访问。服务器理解请求客户端的身份，但拒绝授权访问该资源（权限不足或 IP 封锁）。',
    solution: '检查用户角色与 RBAC 权限配置，确认是否具备操作目标资源的权限。',
  },
  {
    code: 404,
    phrase: 'Not Found',
    category: '4xx',
    meaning: '未找到资源。服务器无法找到请求的 URI 资源，或路由未正确映射。',
    solution: '核对 API 接口 URL、请求路径拼写以及后端路由是否正确注册。',
  },
  {
    code: 405,
    phrase: 'Method Not Allowed',
    category: '4xx',
    meaning: '方法不允许。请求行中指定的请求方法不能用于请求相应的资源（如只允许 POST 却发送了 GET）。',
    solution: '检查响应头 Allow 字段，使用允许的 HTTP 方法重新发起请求。',
  },
  {
    code: 408,
    phrase: 'Request Timeout',
    category: '4xx',
    meaning: '请求超时。服务器在等待客户端发送请求时超时，客户端未在服务器准备等待的时间内完成请求。',
    solution: '检查客户端网络连接稳定性，适当调大超时阈值或简化大文件上传。',
  },
  {
    code: 409,
    phrase: 'Conflict',
    category: '4xx',
    meaning: '状态冲突。请求与当前资源的当前状态发生冲突，常见于版本并发乐观锁冲突或重复唯一索引。',
    solution: '重新获取资源的最新状态，合并修改后重新提交。',
  },
  {
    code: 413,
    phrase: 'Payload Too Large',
    category: '4xx',
    meaning: '请求实体过大。客户端提交的数据量超过了服务器能够或愿意处理的最大限制。',
    solution: '调大反向代理（如 Nginx client_max_body_size）限制，或在前端对图片/文件进行压缩切片。',
  },
  {
    code: 415,
    phrase: 'Unsupported Media Type',
    category: '4xx',
    meaning: '不支持的媒体类型。请求的有效负载格式不受服务器或被请求资源支持。',
    solution: '核查 Content-Type 请求头，如将 text/plain 更正为 application/json。',
  },
  {
    code: 422,
    phrase: 'Unprocessable Entity',
    category: '4xx',
    meaning: '不可处理的实体。请求格式正确，但语义存在业务逻辑错误（常见于表单输入字段验证失败）。',
    solution: '解析后端响应返回的详细字段验证校验错误，提示用户更正表单。',
  },
  {
    code: 429,
    phrase: 'Too Many Requests',
    category: '4xx',
    meaning: '请求过多（限流）。用户在给定的时间内发送了过多请求（Rate Limit）。',
    solution: '检查 Retry-After 响应头，等待指示的时间后再发起下一次请求，并在前端做防抖节流。',
  },

  // 5xx Server Error
  {
    code: 500,
    phrase: 'Internal Server Error',
    category: '5xx',
    meaning: '服务器内部错误。服务器遇到了不知道如何处理的意外情况，导致无法完成请求。',
    solution: '检查后端运行日志、堆栈跟踪（Stack Trace）、未捕获的全局异常或数据库连接池耗尽。',
  },
  {
    code: 501,
    phrase: 'Not Implemented',
    category: '5xx',
    meaning: '功能未实现。服务器不支持完成请求所需的功能。',
    solution: '确认请求的 HTTP 协议或方法是否被当前服务端实现所支持。',
  },
  {
    code: 502,
    phrase: 'Bad Gateway',
    category: '5xx',
    meaning: '错误网关。作为网关或反向代理的服务器，从上游服务器接收到了无效的响应。',
    solution: '检查反向代理（Nginx/Traefik）与后端应用服务（Node.js/Java/Go）之间的端口连接与进程存活。',
  },
  {
    code: 503,
    phrase: 'Service Unavailable',
    category: '5xx',
    meaning: '服务不可用。服务器目前无法使用（因为过载或停机维护）。这通常是临时的状态。',
    solution: '检查服务器 CPU/内存资源利用率，实施自动扩缩容，或等待服务维护完毕。',
  },
  {
    code: 504,
    phrase: 'Gateway Timeout',
    category: '5xx',
    meaning: '网关超时。作为网关或代理的服务器未及时从上游服务器收到响应。',
    solution: '优化慢 SQL、长任务异步化，或适当调大代理服务器（如 proxy_read_timeout）超时时长。',
  },
];
