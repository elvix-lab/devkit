# DevKit 产品需求文档 (Product Requirement Document - PRD)

| 文档版本 | 创建日期 | 状态 | 编写人 | 适用范围 |
| :--- | :--- | :--- | :--- | :--- |
| **v1.0.1** | 2026-09-22 | 已发布 / 持续迭代 | DevKit 架构设计组 | 全平台 Web 端、桌面端与移动端 PWA |

---

## 1. 产品背景与定位 (Background & Vision)

### 1.1 背景现状
在日常软件工程与运维开发过程中，开发者高频使用多种类型的小工具（如 JSON 格式化、JWT 解码、时间戳转换、加解密散列、正则表达式调试等）。
现存的市面在线工具普遍存在以下严重痛点：
1. **数据隐私安全风险极高**：大量第三方格式化网站将用户提交的输入直接回传至远端服务器进行解析，极易导致生产环境配置、数据库账密、JWT Token 或客户敏感数据外泄。
2. **广告侵扰与排版杂乱**：充斥大幅弹窗广告、SEO 垃圾外链与视觉干扰，严重影响开发专注度。
3. **加载慢且不支持离线**：网络环境受限或内网开发时无法正常打开，无法提供类似本地 Native App 的流畅体验。
4. **版本发布更新迟钝**：单页应用（SPA）部署新版本后，用户浏览器由于强缓存机制往往长时间停留在旧版，缺少平滑的更新感应与一键升级机制。

### 1.2 产品定位
**DevKit** 是一款专注于**“零后端传输、纯浏览器沙箱本地计算、极致流畅、开箱即用”**的现代化程序员在线瑞士军刀。结合 PWA 离线能力、双轨版本升级感应机制与精致一致的设计语言，为开发者提供可靠、安全、优雅的一站式研发辅助体验。

---

## 2. 目标用户画像 (Target Personas)

1. **后端开发工程师 (Backend Developers)**：高频需要调试 JSON 数据流、美化 SQL 查询、解析 JWT 鉴权头、计算时间戳、推演 Cron 执行时刻以及测试 API cURL 命令。
2. **前端与 UI/全栈工程师 (Frontend & Fullstack Developers)**：需要实时调试 CSS Grid/Flexbox 布局、对比代码差异、生成/转换图片与多尺寸 Favicon ICO、调配无障碍高对比度调色板、调试贝塞尔缓动动画与 SVG 图形。
3. **运维与 SRE 工程师 (DevOps / SRE)**：需要计算 IPv4/CIDR 子网掩码、排查 HTTP 状态码解决方案、排查正则表达式、生成高强度随机密码及 RSA 密钥对。
4. **安全与质量保障人员 (QA & Security Engineers)**：需要进行哈希校验（MD5/SHA）、对称/非对称加解密验签与 HTML 实体 XSS 字符转义调试。

---

## 3. 核心设计原则 (Core Principles)

- **绝对的隐私安全 (Zero-Backend Principle)**：坚持 100% 浏览器客户端本地计算，禁止私自向任何后端上传分析用户剪贴板及输入数据。
- **开箱即用 (Instant Utility)**：杜绝任何冗余注册门槛与付费墙，页面加载即呈现核心操作面板。
- **无缝离线与 PWA 体验 (Offline-First)**：所有核心类库均内嵌打包，支持断网环境离线运行与一键桌面安装。
- **版本感知与无感迭代 (Smooth Auto-Upgrade)**：服务端发布新版本后，客户端具备双轨检测机制，提供友好的浮窗提醒与一键更新。
- **统一高水准 UI/UX**：严格遵守 Tailwind CSS 规范设计系统，支持暗黑/浅色模式自适应，支持快捷键调用命令面板（`Cmd/Ctrl + K`）。

---

## 4. 详细功能需求规格 (Functional Specifications)

系统按功能域划分为 5 大分类模块，共收录 26+ 项高频工具：

### 4.1 格式化与转换模块 (Format & Transform)
1. **JSON 格式化校验 (`json-formatter`)**：
   - 语法错误定位与高亮（行号与错误提示）；
   - 美化展开（2 空格 / 4 空格缩进）；
   - 紧凑单行压缩（Minify）；
   - 反斜杠转义与去转义（Escape / Unescape）；
   - JSON 键名排序、键值快速统计与一键复制。
2. **SQL 格式化美化 (`sql-formatter`)**：
   - 基于成熟格式化引擎美化复杂 SQL（SELECT, INSERT, UPDATE, JOIN, GROUP BY 等）；
   - 关键字大小写一键规整（大写 UPPERCASE / 小写 lowercase）；
   - 单行紧凑压缩；
   - 常见关系型数据库方言语法兼容。
3. **XML / HTML 格式化 (`xml-html-formatter`)**：
   - 规范标签层级与树形缩进；
   - 清除冗余空白与空行，支持紧凑压缩；
   - 标签对称闭合与语法健康状态检测。
4. **代码与文本对比 (`code-diff`)**：
   - 基于 Myers 差分算法计算两段文本/代码差异；
   - 支持分栏对比（Split View）与统一对比（Unified View）；
   - 行内增删改字符级色彩高亮与差异统计（+新增行 / -删除行）。

### 4.2 编解码与转换模块 (Encode & Decode)
1. **Base64 文本与图片转换 (`base64-converter`)**：
   - 纯文本与 UTF-8 Base64 双向编解码；
   - 支持本地图片文件拖拽上传，即时生成 Base64 Data URL；
   - 支持反向将 Base64 还原为图片实时渲染并下载。
2. **URL 编解码与参数拆解 (`url-encoder`)**：
   - 整体 URI 与 URIComponent 智能编解码；
   - 自动提取 URL 查询参数（Query Parameters），结构化展示为键值对照表格；
   - 支持在表格内直接增删改查参数并实时反向重组新 URL。
3. **JWT 解码与验签调试 (`jwt-debugger`)**：
   - 将 JWT 自动拆解为 Header、Payload 与 Signature 三段颜色标识视图；
   - 自动解析 `iat`、`exp`、`nbf` 等标准时间戳，展示生效状态并计算剩余过期倒计时；
   - 支持输入 Secret 进行本地验签推演。
4. **HTML 实体编码与反编码 (`html-entity`)**：
   - 转义敏感特殊字符（`&`, `<`, `>`, `"`, `'` 等）以规避 XSS 风险；
   - 支持对中文、特殊符号、Emoji 进行进制实体转义（Decimal / Hexadecimal）。
5. **Unicode / UTF-8 / ASCII 转换 (`unicode-ascii`)**：
   - 原生文本与 `\uXXXX` 格式双向互转；
   - 字符 ASCII 码表对应值（Dec, Hex, Bin）及字符集对照查询。

### 4.3 密码学与安全模块 (Crypto & Security)
1. **哈希散列计算器 (`hash-calculator`)**：
   - 包含 MD5、SHA-1、SHA-224、SHA-256、SHA-384、SHA-512、RIPEMD-160；
   - 支持 HMAC 密钥散列扩展计算；
   - 大小写字母哈希结果一键切换与校验比对。
2. **对称加解密 (`symmetric-crypto`)**：
   - 算法覆盖 AES、DES、TripleDES (3DES)、RC4；
   - 支持自定义 Secret Key 与初始向量 (IV)；
   - 支持配置加密工作模式（CBC、ECB、CFB、CTR、OFB）与填充方案（Pkcs7、Iso97971、ZeroPadding）。
3. **RSA 密钥对与非对称加密 (`rsa-crypto`)**：
   - 纯前端生成 1024 / 2048 位公私钥 PEM 密钥对；
   - 支持公钥加密数据、私钥解密验真；
   - 支持密钥文件一键导出与安全复制。
4. **随机强密码 & UUID 生成器 (`password-generator`)**：
   - 高熵值密码生成器：支持自定义长度，灵活勾选大小写、数字、特殊符号与排除易混淆字符（如 0/O, 1/l/I）；
   - UUID 生成器：批量生成标准 UUID v4、GUID 与 NanoID。

### 4.4 网络与运维模块 (Network & DevOps)
1. **Cron 表达式生成与解释 (`cron-parser`)**：
   - 兼容 Linux 5 位、Spring 6 位（含秒）与 Quartz 7 位（含年）标准；
   - 提供秒、分、时、日、月、周各维度的图形化点选生成面板；
   - 自动生成符合人类中文阅读习惯的自然语言描述；
   - 推算并列出未来 8 次实际触发执行时刻。
2. **Unix 时间戳转换器 (`timestamp-converter`)**：
   - 当前秒/毫秒时间戳实时走字；
   - 自由在时间戳与北京时间（GMT+8）、UTC、ISO-8601 标准格式间双向转换；
   - 提供时间差计算与时区推演。
3. **正则表达式在线测试 (`regex-tester`)**：
   - 正则修饰符（g, i, m, s, u）动态配置；
   - 匹配结果实时行内背景高亮与匹配项总数统计；
   - 支持正则表达式捕获组详细拆解展示；
   - 内置手机号、电子邮箱、IPv4/IPv6、身份证号、URL 等数十种高频常用预设。
4. **IP 地址与子网掩码计算 (`ip-subnet-calculator`)**：
   - 支持输入任意 IPv4/CIDR（如 `192.168.1.1/24`）；
   - 计算网络地址、广播地址、子网掩码、反掩码、可用主机地址范围与总可用主机数。
5. **cURL 转多语言代码 (`curl-to-code`)**：
   - 解析标准 cURL 请求命令（Method, Headers, Cookies, Body 数据）；
   - 一键生成 JavaScript Fetch、Axios、Node.js Request、Python Requests、Go net/http 代码段。
6. **HTTP 状态码速查手册 (`http-status`)**：
   - 收录 1xx、2xx、3xx、4xx、5xx 全部标准与扩展状态码；
   - 详述状态码语义、协议背景与官方排错建议。

### 4.5 图形与前端开发模块 (Graphics & Web Dev)
1. **二维码生成与解析识别 (`qrcode-tool`)**：
   - 支持纠错等级（L, M, Q, H）自由调节；
   - 自定义前景色、背景色与尺寸大小；
   - 支持一键导出高清 PNG / 矢量 SVG；
   - 支持文件拖拽与相册上传解析二维码内容。
2. **图片格式转换、压缩与编辑 (`image-studio`)**：
   - 格式互转：支持 ICO（多合一图标包，含 16x16, 32x32, 48x48, 64x64, 128x128, 256x256）、PNG、JPG、WebP、AVIF、BMP、SVG；
   - 智能压缩：基于 Canvas 无损/有损智能调节质量比例，降低目标体积；
   - 图片编辑：等比缩放裁剪、明暗与灰度滤镜、桌面与 Favicon 图标模拟预览。
3. **颜色转换与调色板 (`color-converter`)**：
   - HEX、RGB、HSL、HSV 色值精确无损同步联动转换；
   - 提供 WCAG 2.1 AAA/AA 级无障碍文本对比度测试；
   - 智能生成 10 级色阶色谱与类似色、互补色、分裂互补色方案。
4. **CSS 渐变与阴影生成器 (`css-gradient`)**：
   - 可视化线性渐变（Linear）、径向渐变（Radial）多色标控制与角度滑块；
   - 多重微弥散 Box Shadow 阴影调节与即时代码生成。
5. **文本字数统计与命名转换 (`text-inspector`)**：
   - 字符数、中文字数、英文单词数、行数、字节数（UTF-8）即时统计；
   - 一键转换 camelCase、snake_case、kebab-case、PascalCase、UPPER_CASE 等编程命名风格。
6. **贝塞尔曲线与动画动效 (`animation-curve`)**：
   - 交互式调节 Cubic Bezier 四控制点；
   - 动态球体回弹动效可视化对比与 CSS 缓动代码导出。
7. **CSS Grid & Flexbox 布局设计器 (`css-layout`)**：
   - 网格行列与间距可视化排布，支持 Bento 现代卡片矩阵；
   - 导出生产就绪的标准 CSS 与 Tailwind 类名。
8. **SVG 矢量编辑与代码提取 (`svg-editor`)**：
   - 实时 SVG 源码高亮编辑与可视化画布渲染；
   - 代码美化压缩与一键转换为 React JSX 组件。
9. **SVG 页面分割波浪生成器 (`wave-generator`)**：
   - 动态调整波浪高度、振幅、波峰数量与层叠渐变；
   - 导出网站装饰用 SVG 矢量文件与 CSS 分割代码。

---

## 5. 版本控制与部署升级规范 (Version & Update Architecture)

为解决传统 Web 应用发布后用户因浏览器缓存无法感知新特性的问题，DevKit 采用**双轨平滑实时升级机制**：

```mermaid
graph TD
    Build[打包阶段 npm run build] --> Plugin[scripts/plugins/versionPlugin.ts]
    Plugin --> OutJSON[生成 public/version.json]
    Plugin --> Inject[注入 __APP_VERSION__ 常量]
    
    User[用户打开网页/切回标签页] --> Check[UpdateNotifier 组件]
    Check --> PWA[Service Worker 监听 onNeedRefresh]
    Check --> Fetch[请求 /version.json?t=timestamp]
    
    Fetch --> Comp{版本是否大于当前版本?}
    Comp -- 是 --> Alert[弹出绿色高保真浮窗: 发现新版本]
    Comp -- 否 --> Wait[静默等待 / 30分钟轮询]
    
    Alert --> Click[用户点击: 一键升级]
    Click --> Reload[updateServiceWorker 或 location.reload]
```

### 5.1 构建层：`versionPlugin.ts`
- **文件路径**：`scripts/plugins/versionPlugin.ts`
- **实现逻辑**：
  1. 在 `buildStart` 生命周期中读取 `package.json` 中的版本号；
  2. 结合构建机器当前时间戳（`Date.now()`），构造格式如下的标准版本元数据：
     ```json
     {
       "version": "1.0.1",
       "buildTime": 1726970000000
     }
     ```
  3. 将文件写入 `public/version.json`，确保随静态产物同步部署到 Web 根目录；
  4. 同时通过 Vite 的 `define` 机制注入全局常量 `__APP_VERSION__`，使前端运行时能获取自身的编译期版本。

### 5.2 客户端层：`UpdateNotifier.tsx`
- **文件路径**：`src/components/common/UpdateNotifier.tsx`
- **双重检测逻辑**：
  1. **PWA Service Worker 事件**：集成 `virtual:pwa-register/react` 的 `useRegisterSW`，监听 `onNeedRefresh` 回调；
  2. **页面可见性与定时轮询**：
     - 监听 `document.visibilitychange`，当用户从其他标签页切回当前 DevKit 时，使用 `no-store` 缓存策略静默获取 `/version.json`；
     - 页面长期驻留时，启动 30 分钟后台定时轮询。
  3. **交互体验**：
     - 当检测到新版本，右下角弹出高质感绿色浮窗（`UpdateNotifier Toast`）；
     - 用户点击「一键升级」后，直接触发 Service Worker 激活或页面平滑重载，立享最新功能。

---

## 6. 非功能性需求 (Non-Functional Requirements)

### 6.1 安全性 (Security)
- **零服务端存储与传输**：所有工具操作均处于纯客户端内存运行环境，绝不调用任何收集或存储用户输入的后端接口。
- **XSS 防御**：严格对动态内容进行字符转义与 React DOM 安全封装，严禁直接使用不安全的 `dangerouslySetInnerHTML`。

### 6.2 性能指标 (Performance)
- **首屏秒开**：通过 Vite Tree-shaking 与路由/工具按需加载，首屏静态资源包体积严格控制，Lighthouse 性能跑分保持 90+。
- **计算不阻塞 UI**：高耗能计算（如 2048 位 RSA 密钥生成、高复杂度 Diff 对比）通过异步计算或微任务队列分片执行，确保界面响应保持 60 FPS。

### 6.3 兼容性与自适应 (Compatibility)
- **浏览器兼容性**：主流现代浏览器全兼容（Chrome/Edge 100+、Safari 15+、Firefox 100+）。
- **响应式断点**：完美适配桌面大屏（1440px+）、笔记本（1024px+）、平板（768px+）与移动设备（375px+）。

---

## 7. 产品未来规划 (Roadmap)

- [x] **Phase 1（已完成）**：搭建 5 大核心分类、26 款全量开发高频工具，支持深色/浅色主题、本地历史与快捷键检索。
- [x] **Phase 2（已完成）**：支持 PWA 离线运行，上线 `scripts/plugins/versionPlugin.ts` 与 `UpdateNotifier` 自动化双轨版本感知升级系统。
- [ ] **Phase 3（规划中）**：
  - 增加 Web Worker 专用线程计算，支持千万级大文件/大日志本地毫秒级检索与 Diff；
  - 增加 cURL 导入转 Postman 格式导出；
  - 增加前端 Mock 数据仿真生成器（遵循 faker.js 规范）。
