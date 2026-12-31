# DevKit 产品需求文档 (PRD)

| 文档字段 | 内容 |
| :--- | :--- |
| **产品名称** | DevKit（程序员在线工具箱） |
| **版本号** | `v1.2.0`（与 `package.json` / `changelogs/v1.2.0.md` 保持单一事实源） |
| **更新日期** | 2026-12-30 |
| **文档状态** | 已发布 / 持续迭代 |
| **核心技术栈** | React 19 + TypeScript 7 + Vite 8 + Tailwind CSS v4 + Headless UI v2 |
| **部署形态** | 纯静态 SPA / PWA（构建输出 `docs/`，相对路径 `base: './'` + `HashRouter`） |
| **适用受众** | 产品、设计、前端/全栈研发团队与 AI 辅助编程工具 |

---

## 1. 产品概览 (Overview)

### 1.1 背景与痛点
日常研发、调试与运维过程中，开发者高频依赖 JSON、SQL、JWT、加解密、正则、子网计算、图像与二维码等工具。传统在线工具站普遍存在以下问题：
1. **敏感数据外泄风险**：将生产配置、Token、密钥或客户报文上传至远端服务器解析。
2. **视觉噪音与广告干扰**：弹窗广告、外链导流密集，打断心流。
3. **离线不可用与升级滞后**：弱网/内网环境无法访问；SPA 发布新版本后浏览器长期命中旧缓存，缺乏主动更新提示。
4. **交互组件不统一**：不同工具间表单、下拉、弹窗与折叠区行为割裂，缺少统一键盘可达性与无障碍支持。

### 1.2 核心定位与 Slogan
- **一句话定位**：面向研发与运维工程师的零后端、纯浏览器本地计算、支持离线安装与平滑版本升级的一站式工具箱。
- **Slogan**：`Zero-Backend. Offline-First. Built for Engineers.`

### 1.3 目标用户画像

| 用户角色 | 高频场景 | 核心诉求 |
| :--- | :--- | :--- |
| **后端工程师** | JSON/SQL 排错、JWT 验签、Cron 推演、时间戳转换、cURL 转代码 | 零上传安全保障、多方言/多标准兼容、秒级响应 |
| **前端 / 全栈工程师** | 色彩对比度、Grid/Flex 布局、SVG 安全编辑、贝塞尔曲线、图片与二维码定制 | 实时可视化预览、标准 CSS/JSX/SVG/PNG 一键导出 |
| **运维 / SRE 工程师** | IPv4/CIDR 子网计算、正则回溯测试、HTTP 状态码排查、强密码/RSA 密钥生成 | 计算结果精确、高耗时运算不阻塞主线程 |
| **安全 / QA 人员** | MD5/SHA/HMAC 摘要校验、对称/非对称加解密、HTML 实体 XSS 转义 | 本地闭环、参数可控、密码学安全随机源 |

### 1.4 量化非功能指标

| 指标维度 | 目标值 | 验证口径 |
| :--- | :--- | :--- |
| **数据出站率** | `0%`（所有工具计算纯本地执行） | 浏览器 Network 面板除 `version.json` 外无业务请求 |
| **工具规模** | 5 大分类、29 款高频工具 | `src/tools/registry.ts` 注册总数 |
| **分包策略** | 29 款工具 `100%` `React.lazy` 懒加载 | `docs/assets/` 生成独立工具 Chunk |
| **正则主线程保护** | 单次匹配超时阈值 `1200ms` | Web Worker 异常/超时自动中止 |
| **响应式视口覆盖** | `375px` ～ `1440px+`（含 `h-dvh` 移动视口） | 无横向溢出、无固定宽高裁切 |
| **主题与无障碍** | 6 套主题色 × Light/Dark，支持 `prefers-reduced-motion` 与 `prefers-reduced-transparency` | `src/index.css` 媒体查询生效 |

---

## 2. 系统架构与技术选型 (Architecture & Tech Stack)

### 2.1 技术选型与职责分工

| 分层 | 技术 / 依赖 | 版本（源自 `package.json`） | 核心职责 |
| :--- | :--- | :--- | :--- |
| **UI 核心框架** | `react` / `react-dom` | `^19.0.1` | 视图渲染、Suspense 懒加载、并发特性 |
| **路由方案** | `react-router-dom` | `^7.18.4` | `HashRouter` 适配 GitHub Pages 子路径无刷新路由 |
| **类型系统** | `typescript` | `^7.0.2` | 静态类型约束与 `tsc --noEmit` 校验 |
| **构建与分包** | `vite` / `@vitejs/plugin-react` | `^8.3.0` / `^6.1.1` | ESM 构建、代码分割、输出 `docs/` |
| **样式系统** | `tailwindcss` / `@tailwindcss/vite` | `^4.3.3` | 原子化样式、Design Tokens 与毛玻璃模式 |
| **无障碍交互原语** | `@headlessui/react` | `^2.2.10` | `Select`、`Combobox`、`Modal`、`Disclosure`、`Tabs`、`ToggleSwitch` |
| **动效与图标** | `motion` / `lucide-react` | `^12.23.24` / `^0.546.0` | 微交互过渡与统一线性图标 |
| **离线与更新** | `vite-plugin-pwa` | `^1.3.0` | Workbox 预缓存、Manifest 生成、`onNeedRefresh` |
| **核心计算引擎** | `crypto-js` / `jsencrypt` / `sql-formatter` / `diff` / `dayjs` / `qrcode` / `jsqr` | 见 `package.json` | 散列加解密、RSA、SQL 格式化、Myers Diff、时间计算、二维码编解码 |

### 2.2 系统分层架构图

```text
+-------------------------------------------------------------------------+
|                           Presentation / Shell                          |
|  App.tsx (HashRouter + ErrorBoundary + Suspense + AppProvider)          |
|  components/layout/ : Header | Sidebar | CommandPalette | AppLoader     |
+-------------------------------------------------------------------------+
             |                                      |
             v                                      v
+-----------------------------------+  +----------------------------------+
|    Pure UI Layer (components/ui)  |  |  Common Layer (components/common)|
|  Headless UI v2 封装（无业务耦合） |  |  业务通用容器与系统能力           |
|  Button | Badge | Input | Select  |  |  ToolLayout | JsonTreeView       |
|  Combobox | Modal | Disclosure    |  |  ErrorBoundary | ToastContainer  |
|  Tabs | ToggleSwitch              |  |  UpdateNotifier | ChangelogModal |
+-----------------------------------+  |  CrystalAuroraBackground         |
             |                         +----------------------------------+
             +------------------+-------------------+
                                v
+-------------------------------------------------------------------------+
|                 Feature Modules (src/tools/* - Lazy Loaded)             |
|  format/ (4)  |  encode/ (5)  |  crypto/ (4)  |  devops/ (6) | graphics/(10)
|  registry.ts (单一工具元数据注册表：路由 ID、分类、搜索关键词、样例输入) |
+-------------------------------------------------------------------------+
                                |
                                v
+-------------------------------------------------------------------------+
|           Pure Computation & Utility Layer (src/utils & Workers)        |
|  qrStyleRenderer.ts (17 款纯 SVG 艺术预设) | qrDecoder.ts (多轮阈值解码) |
|  curveFitting.ts (最小二乘/非线性拟合)      | clipboard.ts / format.ts    |
|  Regex Web Worker (1200ms 超时隔离)         | Native Web Crypto API       |
+-------------------------------------------------------------------------+
                                |
                                v
+-------------------------------------------------------------------------+
|              Build & Update Pipeline (vite.config.ts + scripts/)        |
|  scripts/plugins/versionPlugin.ts -> docs/version.json + docs/.nojekyll |
|  VitePWA (Workbox, registerType: 'prompt', base: './')                  |
+-------------------------------------------------------------------------+
```

**分层解耦约束**：
1. `src/components/ui/` **禁止引入** `AppContext`、`TOOLS_LIST` 或任何业务类型；统一通过 `src/components/ui/index.ts` 导出。
2. `src/components/common/` 承载跨工具复用的业务容器、更新提醒与异常隔离。
3. 所有工具通过 `src/tools/registry.ts` 注册元数据，通过 `src/App.tsx` 的 `React.lazy` 路由动态加载，禁止跨工具直接耦合内部状态。

---

## 3. UI/UX 与设计规范 (Design System)

### 3.1 全局布局架构

```text
+---------------------------------------------------------------------------+
| Header (56px) : 品牌 Logo | 全局搜索触发 (Cmd/Ctrl+K) | 主题/毛玻璃/更新日志 |
+-----------------+---------------------------------------------------------+
| Sidebar         | Main Workspace (ToolLayout)                             |
| (可折叠/抽屉)    | +-----------------------------------------------------+ |
| - 常用收藏       | | 工具标题 / 描述 / 徽章 / 操作栏（样例/清空/收藏）       | |
| - 最近使用       | +-----------------------------------------------------+ |
| - 5 大分类导航   | | 自适应内容区（单栏 / 双栏对比 / 左控右览 / 卡片网格）    | |
|   (29 款工具)    | |                                                     | |
|                 | +-----------------------------------------------------+ |
+-----------------+---------------------------------------------------------+
  Floating Layer  : CommandPalette (Modal) | ToastContainer | UpdateNotifier
```

### 3.2 Design Tokens（源自 `src/index.css`）

**基础表面与文本色板（默认 `emerald` 主题）**：

| Token | Light 模式 | Dark 模式 | 用途 |
| :--- | :--- | :--- | :--- |
| `--primary` | `#10b981` | `#10b981` | 品牌主强调色、激活态、焦点环 |
| `--primary-hover` | `#059669` | `#059669` | 主色悬停态 |
| `--bg-page` | `#f8fafc` | `#090d16` | 页面背景底层 |
| `--bg-surface` | `#ffffff` | `#0f172a` | 卡片、输入框、侧边栏主表面 |
| `--bg-surface-secondary` | `#f1f5f9` | `#1e293b` | 次级底板、Hover 态、分组底色 |
| `--border-color` | `#e2e8f0` | `#334155` | 1px 结构分隔线 |
| `--text-main` | `#0f172a` | `#f8fafc` | 主标题与正文 |
| `--text-muted` | `#64748b` | `#94a3b8` | 辅助说明、标签与次级信息 |

**6 套可选主题色板（`[data-theme]`）**：

| Theme ID | `--primary` | `--primary-hover` | 风格定位 |
| :--- | :--- | :--- | :--- |
| `emerald`（默认） | `#10b981` | `#059669` | 极客翡翠绿 |
| `frost` | `#06b6d4` | `#0891b2` | 冰川青蓝 |
| `gold`（兼容 `teal`） | `#f59e0b` | `#d97706` | 暖琥珀金 |
| `rose` | `#f43f5e` | `#e11d48` | 绯红玫瑰 |
| `blue` | `#3b82f6` | `#2563eb` | 深海科技蓝 |
| `violet` | `#8b5cf6` | `#7c3aed` | 霓虹紫罗兰 |

**排版、圆角与动效物理曲线**：
- **字体栈**：UI 使用 `'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`；代码/数值统一使用 `'Fira Code', 'JetBrains Mono', monospace` 并开启 `font-variant-numeric: tabular-nums`。
- **动效曲线**：`--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`、`--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)`、`--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)`；仅动画化 `transform` 与 `opacity`。
- **毛玻璃模式**：挂载 `html.crystal-glass` 时启用 `backdrop-filter: blur(16px~18px) saturate(155%~160%)` 与高光细边；在 `prefers-reduced-transparency: reduce` 下自动降级为纯色表面。
- **交互一致性**：所有弹窗/下拉/可编辑下拉/折叠面板/标签页均通过 Headless UI v2 实现，具备完整的键盘方向键、Escape 关闭、焦点管理与 ARIA 语义；下拉浮层使用 `anchor="bottom start"` 避免被父容器 `overflow` 裁切。

---

## 4. 功能需求矩阵 (Functional Requirements)

> 优先级说明：`P0` 核心必备发布项；`P1` 重要增强体验；`P2` 进阶扩展工具。当前 `v1.2.0` 已实现全部 29 款工具。

### 4.1 格式化与转换 (`format`)

| ID | 工具名称 | 优先级 | 状态 | 功能说明 (What) | 核心交互 / 边界条件 | 验收标准 (AC) |
| :--- | :--- | :---: | :---: | :--- | :--- | :--- |
| `json-formatter` | JSON 格式化校验 | P0 | 已完成 | 校验、2/4 空格美化、压缩、转义/去转义、键排序、树形预览 | 非法 JSON 展示定位错误信息，禁止抛出未捕获异常；支持一键复制/加载样例 | 合法 JSON 输出与 `JSON.parse` 等价；空输入不报错 |
| `sql-formatter` | SQL 格式化美化 | P0 | 已完成 | 多方言 SQL 美化、关键字大小写规整、单行压缩 | 基于 `sql-formatter` 引擎；空输入或特殊注释不崩 | `SELECT`/`JOIN`/`GROUP BY` 缩进对齐且大小写可切换 |
| `xml-html-formatter` | XML / HTML 格式化 | P1 | 已完成 | 标签层级缩进、压缩、闭合健康度校验 | 兼容 HTML void tags、注释、CDATA、`DOCTYPE`、`<?xml ?>` 与短内联标签 | 无误报空标签未闭合，压缩后去除冗余空白 |
| `code-diff` | 代码与文本对比 | P0 | 已完成 | 基于 Myers 算法的行级/字符级差异对比 | 支持分栏（Split）与统一（Unified）双视图切换，显示 `+`/`-` 行统计 | 相同文本差异计数为 `0`；增删改高亮准确 |

### 4.2 编解码与转换 (`encode`)

| ID | 工具名称 | 优先级 | 状态 | 功能说明 (What) | 核心交互 / 边界条件 | 验收标准 (AC) |
| :--- | :--- | :---: | :---: | :--- | :--- | :--- |
| `base64-converter` | Base64 文本与图片转换 | P0 | 已完成 | UTF-8 文本双向编解码，图片拖拽转 Data URL 及反向预览下载 | 正确处理多字节中文/Emoji；非法 Base64 给出友好错误提示 | 文本往返编解码无损；图片上传可即时预览与下载 |
| `url-encoder` | URL 编解码与参数拆解 | P0 | 已完成 | `URI` / `URIComponent` 双向转换与 Query 参数可视化表格编辑 | 参数表格支持增删改查并反向实时重组 URL | 中文参数编解码准确，空值参数不丢键 |
| `jwt-debugger` | JWT 解码与验签调试 | P0 | 已完成 | 拆解 Header / Payload / Signature，解析 `iat`/`exp`/`nbf` 并支持 HMAC 验签 | 非三段式 Token 提示格式错误；展示过期倒计时/已过期状态 | 标准 HS256 示例可完整解码并校验签名真伪 |
| `html-entity` | HTML 实体编码与反编码 | P1 | 已完成 | `& < > " '` 与十进制/十六进制实体双向转义 | 支持中文、特殊符号及 Emoji 实体转换 | 转义结果可有效防范裸 HTML 注入，反转义无损 |
| `unicode-ascii` | Unicode / UTF-8 / ASCII 转换 | P1 | 已完成 | `\uXXXX`、`UTF-16` 代理对与 `\u{...}` 互转及码值表查询 | 按完整 Unicode 码点切分（避免 Emoji 截断），展示前 50 项 Dec/Hex/Bin | 含 Emoji 文本往返转换完整无乱码 |

### 4.3 密码学与安全 (`crypto`)

| ID | 工具名称 | 优先级 | 状态 | 功能说明 (What) | 核心交互 / 边界条件 | 验收标准 (AC) |
| :--- | :--- | :---: | :---: | :--- | :--- | :--- |
| `hash-calculator` | 哈希散列计算器 | P0 | 已完成 | 计算 MD5、SHA-1/224/256/384/512、RIPEMD-160 与 HMAC | 支持大小写一键切换与目标哈希值比对 | 摘要结果与标准向量一致 |
| `symmetric-crypto` | 对称加解密 | P0 | 已完成 | AES / DES / 3DES / RC4，自定义 Key、IV、模式与 Padding | 随机密钥/IV 强制使用 `crypto.getRandomValues`；解密失败友好提示 | 相同参数下加密后可完整解密还原明文 |
| `rsa-crypto` | RSA 密钥对生成与加解密 | P1 | 已完成 | 生成 1024/2048 位公私钥 PEM，支持加解密与签名校验 | 优先调用异步原生 Web Crypto API（SPKI/PKCS#8），不可用环境自动降级 | 生成过程不阻塞主线程，支持导出/复制密钥 |
| `password-generator` | 随机强密码 & UUID 生成器 | P0 | 已完成 | 批量生成高熵随机密码、UUID v4 与 NanoID，量化检测强度 | 支持排除易混淆字符（`0/O`、`1/l/I`）；UUID 降级仍使用 CSPRNG | 输出无重复碰撞，长度与字符集严格遵守勾选 |

### 4.4 网络与运维 (`devops`)

| ID | 工具名称 | 优先级 | 状态 | 功能说明 (What) | 核心交互 / 边界条件 | 验收标准 (AC) |
| :--- | :--- | :---: | :---: | :--- | :--- | :--- |
| `cron-parser` | Cron 表达式生成与解释 | P0 | 已完成 | 兼容 5/6/7 位标准，图形化配置、中文解读与未来 8 次执行时刻推演 | 非法字段范围给出明确提示 | 标准表达式可稳定列出后续 8 次触发时间 |
| `timestamp-converter` | Unix 时间戳转换器 | P0 | 已完成 | 秒/毫秒实时走字，北京时间 / UTC / ISO-8601 互转与时间差计算 | 支持自动识别 10 位秒级与 13 位毫秒级 | 双向转换误差为 `0ms` |
| `regex-tester` | 正则表达式在线测试 | P0 | 已完成 | 动态修饰符、实时高亮匹配、捕获组提取、替换测试与模板库 | 在独立 Web Worker 中执行（`1200ms` 超时自动终止防卡死）；切换预设重置标志位 | 恶意回溯正则不冻结页面 UI |
| `ip-subnet-calculator` | IP 地址与子网掩码计算 | P1 | 已完成 | 计算网络地址、广播地址、掩码、反掩码、可用范围与主机数 | 严格校验 IPv4 八位组（`0–255`）与 CIDR 前缀（`0–32`） | 边界前缀 `/0`、`/31`、`/32` 与非法输入处理正确 |
| `curl-to-code` | cURL 转多语言请求代码 | P1 | 已完成 | 解析 Method / Headers / Cookies / Body 生成 Fetch、Axios、Python、Go 代码 | 支持多行续行符 `\` 与单双引号转义 | 生成代码语法正确、参数不丢失 |
| `http-status` | HTTP 状态码速查表 | P1 | 已完成 | 收录 1xx–5xx 标准与扩展状态码语义及排错建议 | 支持关键词/数字即时筛选 | 搜索 `404`、`502` 等秒出结果与建议 |

### 4.5 图形与前端开发 (`graphics`)

| ID | 工具名称 | 优先级 | 状态 | 功能说明 (What) | 核心交互 / 边界条件 | 验收标准 (AC) |
| :--- | :--- | :---: | :---: | :--- | :--- | :--- |
| `qrcode-tool` | 二维码生成与解析识别 | P0 | 已完成 | 单张/批量生成与上传/粘贴识别；17 款纯 SVG 艺术预设、自定义 Logo 与样式微调 | ① 导出尺寸采用**单个 `Combobox` 可编辑下拉框**，支持预设选择（128–1024）与直接输入自定义整数（自动钳制至 `128–1024 px`）；打开下拉时展示全部预设，输入后按字符过滤，Enter/失焦提交；② 顶部模式切换使用 `Tabs`，容错率使用 `Select`，样式微调面板使用 `Disclosure`；③ 启用中心图标或自定义 Logo 自动切换 `H` 级容错；④ `qrDecoder.ts` 支持多轮对比度/高亮度阈值解码彩色渐变码 | 选中态边框完整无裁切；17 款预设均可实时渲染导出 PNG/SVG；单输入框可直选也可手输 128–1024 任意尺寸 |
| `image-studio` | 图片格式转换、压缩与编辑 | P0 | 已完成 | 支持 ICO 多尺寸包、PNG/JPG/WebP/AVIF/BMP/SVG 互转、压缩与调色 | 预览销毁时及时调用 `URL.revokeObjectURL` 防内存泄漏 | 导出的 `.ico` 包含多分辨率图标；无明显内存持续上涨 |
| `color-converter` | 颜色转换与调色板 | P1 | 已完成 | HEX/RGB/HSL/HSV 互转、WCAG/APCA 对比度校验与 10 级色阶导出 | 输入非法色值不崩溃并保留上次有效预览 | 对比度评级与 WCAG 2.1 AA/AAA 公式一致 |
| `css-gradient` | CSS 渐变与阴影生成器 | P1 | 已完成 | 线性/径向/圆锥渐变多色标与多层 Box Shadow 可视化导出 | 实时生成可复制标准 CSS 声明 | 预览效果与复制代码渲染一致 |
| `text-inspector` | 文本字数统计与命名转换 | P1 | 已完成 | 字符/汉字/单词/行数/UTF-8 字节统计及多种代码命名互转 | 正确区分中文字符与英文单词，支持 camel/snake/kebab/Pascal/UPPER | 混合中英文统计准确，转换结果无多余下划线 |
| `animation-curve` | 动画曲线与贝塞尔缓动 | P2 | 已完成 | 三次贝塞尔控制点拖拽、动态回弹对比与 CSS 导出 | 控制点拖拽实时同步曲线与 `cubic-bezier(...)` 字符串 | 球体回弹动画与参数同步更新 |
| `css-layout` | CSS 现代布局设计器 | P1 | 已完成 | 可视化 Grid / Flexbox 与 Bento 矩阵排布，导出 CSS 与 Tailwind | 行列数与间距变化即时重排 | 生成的 CSS/Tailwind 类名可直接粘贴复用 |
| `svg-editor` | SVG 矢量图形与代码编辑器 | P1 | 已完成 | 源码编辑、预览、格式化压缩与 JSX / Data-URI 导出 | 预览经 `DOMParser('image/svg+xml')` 清洗，剥离 `<script>`、`on*` 事件与不安全 URL | 含 XSS 向量 SVG 无法执行脚本 |
| `wave-generator` | SVG 页面分割波浪生成器 | P2 | 已完成 | 多层波浪参数调节与 SVG/CSS 导出 | 使用安全 React JSX `<svg>` 与 hex 颜色校验渲染，禁用 `dangerouslySetInnerHTML` | 参数调整即时更新，导出文件可独立打开 |
| `curve-fitting` | 曲线拟合与方程求解器 | P2 | 已完成 | 线性、多项式、指数、对数、高斯与 4PL Logistic 模型拟合及预测 | 输入数据不足或奇异矩阵时给出可读提示，输出 `R²` 拟合优度指标 | 标准示例数据拟合结果稳定、`R²` 计算正确 |

### 4.6 全局系统能力

| 功能点 | 优先级 | 交互与边界要求 | 验收标准 (AC) |
| :--- | :---: | :--- | :--- |
| **命令面板 (`CommandPalette`)** | P0 | `Cmd/Ctrl + K` 唤起，基于 Headless UI `Modal` (`align="top"`)；支持关键词/拼音/英文模糊检索工具 | 键盘上下键选工具、Enter 跳转、Escape 关闭 |
| **双轨版本更新 (`UpdateNotifier` + `ChangelogModal`)** | P0 | 监听 PWA `onNeedRefresh` + `visibilitychange` / 30 分钟轮询请求 `${BASE_URL}version.json?t=...`（`no-store`） | 新版本发布后右下角提示更新，弹窗可查阅 `changelogs/v*.md` 完整历史 |
| **异常隔离 (`ErrorBoundary`)** | P0 | 包裹工具主内容区与全局视图 | 单个工具渲染异常不导致整站白屏，提供重试/切换入口 |
| **本地偏好持久化** | P1 | `localStorage` 安全读写封装（收藏、历史记录、主题、毛玻璃开关） | 无痕/受限存储环境抛错被静默兜底，不中断渲染 |

---

## 5. 非功能性需求与工程规范 (NFR & Engineering)

### 5.1 安全与容错
- **零后端传输**：所有业务解析、加解密与图像编解码均在浏览器内存执行。
- **XSS 防护**：`svg-editor` 经 `DOMParser` 清洗；`wave-generator` 使用 JSX `<svg>` 与 hex 校验；杜绝不安全的 HTML 注入。
- **密码学随机数**：密钥/IV 与 UUID 降级路径统一采用 `crypto.getRandomValues`。

### 5.2 离线 PWA 与双轨版本更新流程

```text
[npm run build]
      |
      +---> scripts/plugins/versionPlugin.ts
      |        |-- 读取 package.json 版本号 + 扫描排序 changelogs/v*.md
      |        |-- 输出 docs/version.json 与 docs/.nojekyll
      |        +-- 注入 __APP_VERSION__
      |
      +---> vite-plugin-pwa (Workbox, registerType: 'prompt', includeManifestIcons: false)
               +-- 输出 Service Worker 与相对路径 manifest.webmanifest

[运行时客户端 UpdateNotifier.tsx]
      |-- 通道 1: Service Worker onNeedRefresh 回调
      |-- 通道 2: visibilitychange / 30min 轮询 -> fetch(`${BASE_URL}version.json?t=...`)
      v
  [比对远端 version !== __APP_VERSION__]
      |-- 是 --> 弹出主题色升级提醒卡片 --> 点击「立即更新」--> updateServiceWorker / reload
      +-- 否 --> 保持静默等待
```

### 5.3 项目目录规范

```text
├── changelogs/                 # 独立版本更新日志 (v1.0.0.md ~ v1.2.0.md)
├── docs/                       # 生产构建输出目录 (GitHub Pages 发布源)
├── public/                     # 静态图标与公共资源
├── scripts/plugins/            # Vite 自定义构建插件 (versionPlugin.ts)
├── src/
│   ├── components/
│   │   ├── ui/                 # 纯 UI 原语 (Headless UI v2 封装，零业务依赖)
│   │   ├── common/             # 业务通用组件 (ToolLayout, UpdateNotifier, ErrorBoundary...)
│   │   └── layout/             # 应用壳层 (Header, Sidebar, CommandPalette, AppLoader)
│   ├── context/                # 全局状态 (主题、收藏、历史记录、Toast)
│   ├── hooks/                  # 通用自定义 Hooks
│   ├── tools/                  # 29 款按模块归类且懒加载的工具 + registry.ts
│   ├── utils/                  # 纯函数算法与渲染引擎 (QR 渲染/解码、曲线拟合等)
│   ├── App.tsx                 # 路由与主框架入口
│   └── index.css               # Tailwind CSS v4 入口与 Design Tokens
├── vite.config.ts              # Vite / PWA / GitHub Pages 相对路径配置
├── package.json                # 依赖与版本单一事实源
├── PRD.md                      # 产品需求文档（本文档）
└── README.md                   # 项目门面与上手文档
```

---

## 6. 路线图与里程碑 (Roadmap)

- **MVP（`v1.0.x` · 已完成）**：建立 5 大分类基础工具集、Light/Dark 与主题色联动、命令面板检索与离线 PWA 框架。
- **体验与部署升级（`v1.1.0` · 已完成）**：补齐曲线拟合与图片工坊、上线 `versionPlugin.ts` + `UpdateNotifier` 双轨自动更新提醒与 `changelogs/` 历史清单。
- **审计加固、艺术二维码与组件重构（`v1.2.0` · 当前版本）**：
  - [x] 完成上线前全面审计修复（`React.lazy` 拆包、`ErrorBoundary`、SVG/波浪 XSS 加固、Regex Web Worker 超时保护、异步 Web Crypto RSA）；
  - [x] 适配 GitHub Pages `docs/` 相对路径部署（`base: './'` + `HashRouter` + `docs/.nojekyll`）；
  - [x] 二维码工坊新增 17 款纯 SVG 艺术预设、自定义 Logo 上传、可视化微调卡片及多轮高亮度阈值解码；
  - [x] 引入 `@headlessui/react` v2，沉淀 `src/components/ui/` 纯 UI 组件层（含合并预设与自定义输入的单框 `Combobox`）。
- **远期规划（`v1.3+` · 规划中）**：
  - [ ] 将大文本/大日志本地搜索与 Diff 迁移至专用 Web Worker；
  - [ ] 新增 cURL 转 Postman Collection 格式导出；
  - [ ] 新增基于 Schema 的本地 Mock 数据仿真生成器。
