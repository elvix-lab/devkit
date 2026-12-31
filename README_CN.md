# DevKit

[English](README.md) | **简体中文**

**零后端传输，离线可用，为工程师打造的本地工具箱。**  
纯浏览器端计算的现代化开发者工具集合，内置 5 大分类 29 款高频工具、PWA 离线缓存及多语言支持（`English`、`简体中文`、`日本語`）。

![Version](https://img.shields.io/badge/version-1.2.0-10b981.svg)
![React](https://img.shields.io/badge/React-19-06b6d4.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-7-3b82f6.svg)
![Vite](https://img.shields.io/badge/Vite-8-8b5cf6.svg)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-v4-06b6d4.svg)
![HeadlessUI](https://img.shields.io/badge/Headless_UI-v2-0f172a.svg)
![i18n](https://img.shields.io/badge/i18n-EN%20%7C%20中文%20%7C%20日本語-0284c7.svg)
![PWA](https://img.shields.io/badge/PWA-Offline--Ready-10b981.svg)

```text
+---------------------------------------------------------------------------+
| DevKit  |  Cmd/Ctrl+K 全局检索  |  语言 / 6 套配色 / 深浅 / 毛玻璃 / 日志 |
+-----------------+---------------------------------------------------------+
| 常用收藏         |                                                         |
| 格式化与转换 (4) |   纯客户端工作区 (29 款懒加载工具)                        |
| 编解码与转换 (5) |   JSON · SQL · JWT · AES/RSA · Cron · Regex · 子网计算  |
| 密码学与安全 (4) |   二维码工坊 · 图片编辑 · 调色板 · 曲线拟合               |
| 网络与运维   (6) |                                                         |
| 图形与前端  (10) |   数据 0 上传 · 支持断网 PWA · 新版本无感提醒             |
+-----------------+---------------------------------------------------------+
```

---

## ✨ 核心特性

- **纯本地零后端**：所有 JSON、SQL、JWT、密钥与图片均在浏览器沙箱内处理，敏感数据不离开设备。
- **多语言支持（EN / ZH / JA）**：首次访问自动跟随浏览器语言，手动切换后持久化至 `localStorage`，缺失条目自动兜底英文。
- **离线 PWA 与平滑升级**：集成 Vite PWA（Workbox）离线缓存，配合 `versionPlugin` 与 `UpdateNotifier` 自动检测新版本并展示完整更新记录。
- **统一 Headless UI 组件层**：纯 UI 原语基于 `@headlessui/react` v2 封装于 `src/components/ui/`，完整支持键盘导航、焦点管理与 ARIA 语义。
- **主线程保护与按需分包**：29 款工具全量 `React.lazy` 分包；正则匹配运行于超时可中止的 Web Worker 中，RSA 密钥生成优先使用原生 Web Crypto API。
- **高度可定制二维码工坊**：17 款纯 SVG 艺术预设、前景/背景离线图库、透明底导出、旋转与外边距、Logo 形状/白底/描边、6 套情景模板、文字效果叠加、`128–1024 px` 单框尺寸输入及本地解码识别。
- **主题与无障碍设计**：6 套主题配色、Light/Dark 模式与可选毛玻璃效果，自动尊重 `prefers-reduced-motion` 与 `prefers-reduced-transparency`。

---

## 🧰 工具一览（29 款）

| 分类 | 包含工具 |
| :--- | :--- |
| **格式化与转换 (4)** | JSON 格式化校验、SQL 格式化美化、XML / HTML 格式化、代码与文本对比 (Diff) |
| **编解码与转换 (5)** | Base64 文本与图片转换、URL 编解码与参数拆解、JWT 解码与验签调试、HTML 实体转换、Unicode / UTF-8 / ASCII |
| **密码学与安全 (4)** | 哈希散列 (MD5/SHA/HMAC)、对称加解密 (AES/DES/3DES/RC4)、RSA 密钥对与加解密、随机强密码 & UUID / NanoID |
| **网络与运维 (6)** | Cron 表达式生成与解释、Unix 时间戳转换、正则表达式测试、IP / CIDR 子网计算、cURL 转多语言代码、HTTP 状态码速查 |
| **图形与前端 (10)** | 二维码生成与解析、图片格式转换/压缩/编辑、颜色转换与调色板、CSS 渐变与阴影、文本统计与命名转换、贝塞尔缓动曲线、CSS Grid/Flex 布局、SVG 安全编辑器、SVG 分割波浪、曲线拟合与方程求解 |

> 各工具的详细交互规则、边界条件与验收标准请查阅 [PRD.md](PRD.md)。

---

## 🚀 快速开始

### 环境要求
- Node.js >= 20（推荐使用 `npm` 或 `bun`）

### 本地开发

```bash
git clone <your-repo-url>
cd <repo-dir>
npm install
npm run dev
```

启动后访问 `http://localhost:3000`。

### 校验与构建

```bash
npm run lint
npm run build
npm run preview
```

生产构建默认输出至 `docs/`（`base: './'` + `HashRouter`），自动附带 `docs/version.json` 与 `docs/.nojekyll`。在 GitHub 仓库 **Settings → Pages → Build and deployment** 中选择 `/docs` 即可直接发布。

---

## 🛠️ 技术栈

| 领域 | 技术 |
| :--- | :--- |
| **框架与路由** | React 19、TypeScript 7、React Router v7 (`HashRouter`) |
| **构建与离线** | Vite 8、`vite-plugin-pwa` (Workbox)、自定义 `versionPlugin` |
| **样式与 UI** | Tailwind CSS v4、Headless UI v2 (`@headlessui/react`)、Lucide Icons、Motion |
| **国际化 (i18n)** | 零依赖强类型词典（`src/i18n/`：`en`、`zh`、`ja`） |
| **核心引擎** | `crypto-js`、`jsencrypt`、`sql-formatter`、`diff`、`dayjs`、`qrcode`、`jsqr` |

---

## 📁 目录结构

```text
├── changelogs/                  # 独立版本发布记录 (v1.0.0.md ~ v1.2.0.md)
├── docs/                        # 生产构建输出目录（GitHub Pages 发布源）
├── public/                      # 静态资源与图标
├── scripts/plugins/             # 自定义 Vite 插件 (versionPlugin.ts)
├── src/
│   ├── components/
│   │   ├── ui/                  # 纯 UI 原语（Headless UI v2 封装，无业务耦合）
│   │   ├── common/              # 业务通用组件（ToolLayout、UpdateNotifier、ErrorBoundary）
│   │   └── layout/              # 应用壳层（Header、Sidebar、CommandPalette、AppLoader）
│   ├── context/                 # 全局状态（语言、主题、收藏、Toast）
│   ├── i18n/                    # EN / ZH / JA 词典、工具文案映射与语言探测
│   ├── hooks/                   # 通用 React Hooks
│   ├── tools/                   # 5 大分类 29 款懒加载工具与 registry.ts 注册表
│   ├── utils/                   # 纯函数算法与渲染引擎（QR 渲染/图库/解码、曲线拟合）
│   ├── App.tsx                  # 应用入口与路由分发
│   └── index.css                # Tailwind CSS v4 与 Design Tokens
├── vite.config.ts               # Vite / PWA / GitHub Pages 打包配置
├── package.json                 # 依赖与版本号单一事实源
├── PRD.md                       # 产品需求文档
├── README.md                    # 英文说明文档
└── README_CN.md                 # 中文说明文档
```

---

## 🗺️ 路线图

- [x] **v1.0**：5 大分类核心工具集、深浅模式与全局命令面板（`Cmd/Ctrl + K`）
- [x] **v1.1**：图片工坊、曲线拟合求解器、PWA 离线支持与双轨自动更新提示
- [x] **v1.2**：审计加固（Web Worker 正则、Web Crypto RSA、SVG 安全清洗）、GitHub Pages `docs/`、Headless UI 组件层重构、二维码深度定制（17 套预设、图库、Logo 效果、6 套情景模板、文字叠加）及 EN/ZH/JA 国际化
- [ ] **v1.3+**：全工具内部文案多语言补全、大文本 Diff Worker 化、cURL 转 Postman、本地 Mock 数据生成器

---

## 📄 开源协议与贡献

欢迎提交 Issue 或 Pull Request：新增工具请在 `src/tools/registry.ts` 注册元数据，在 `src/i18n/tools.ts` 补齐多语言标题与简介，优先复用 `src/components/ui/` 原语；发布新版本请同步更新 `package.json` 与 `changelogs/v*.md`。  
本项目采用 **MIT License** 许可协议。
