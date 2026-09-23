# DevKit - 程序员现代在线工具箱

> **零后端、全客户端计算、极致安全与流畅体验的现代化开发者在线瑞士军刀。**

![License](https://img.shields.io/badge/license-MIT-emerald.svg)
![React](https://img.shields.io/badge/React-19-blue.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue.svg)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-v4-teal.svg)
![PWA](https://img.shields.io/badge/PWA-Offline--Ready-success.svg)

---

## 🌟 核心特色 (Highlights)

- **🛡️ 纯客户端零数据泄露 (Zero-Backend Privacy)**：所有 JSON、SQL、密码、密钥、代码对比与敏感文本均在浏览器沙箱本地即时计算，数据绝不上传任何第三方服务器。
- **⚡ 秒级即时响应与离线支持 (PWA & Offline-First)**：采用 Vite 构建体系与 Workbox 离线缓存，支持桌面与移动端 PWA 安装，断网无缝使用。
- **🔄 双轨平滑实时升级与版本发布历史清单 (Auto-Update & Changelog)**：
  - 构建阶段通过 `scripts/plugins/versionPlugin.ts` 自动扫描 `changelogs/v*.md` 独立版本日志，聚合输出根目录 `CHANGELOG.md` 及运行时 `version.json`；
  - 客户端通过 Service Worker 生命周期与页面可见性监听（`visibilitychange`）双重感知版本变动；
  - 浮现高保真升级提醒卡片，展示新版版本号、关键更新清单并支持「一键升级」及随时查阅「版本历史更新清单」。
- **🎨 统一高保真设计语言 (Tailwind CSS v4 + Lucide)**：支持深色/浅色主题自适应无缝切换、全局快捷指令面板（`Cmd/Ctrl + K`）、一键清空与复制、常用收藏等便捷操作。

---

## 🧰 功能矩阵 (Tool Matrix)

DevKit 收录了 5 大核心分类共 26+ 款高频实用工具：

### 1. 格式化与转换 (Format & Transform)
- **JSON 格式化校验**：语法纠错、美化缩进、紧凑压缩、转义/去转义、JSONPath 快速提取与键值统计。
- **SQL 格式化美化**：复杂查询语句缩进对齐、关键词智能大小写转换、单行压缩。
- **XML / HTML 格式化**：标签自动缩进、多余空白清除、结构压缩与闭合校验。
- **代码与文本对比 (Diff)**：基于 Myers 差分算法，行级/字符级高亮展示新增、修改与删除差异。

### 2. 编解码与转换 (Encode & Decode)
- **Base64 文本与图片转换**：支持双向字符串编解码，支持文件拖拽与图片 Data-URL 互转预览。
- **URL 编解码与参数拆解**：智能识别 Query 参数并格式化为交互式键值表格，支持在线修改与重组。
- **JWT 解码与验签调试**：解构 Header、Payload 与 Signature，高亮展示过期时间（exp/nbf）并提供倒计时。
- **HTML 实体转换**：防 XSS 必备，快速转义/反转义 `&`, `<`, `>`, `"`, `'` 以及多国语言字符。
- **Unicode / UTF-8 / ASCII 转换**：文本与 `\uXXXX` 格式互转，提供字符 Hex/Binary/Dec 码值速查。

### 3. 密码学与安全 (Crypto & Security)
- **哈希散列计算器**：即时计算 MD5, SHA-1, SHA-224, SHA-256, SHA-384, SHA-512, RIPEMD-160 及 HMAC 摘要。
- **对称加解密 (AES / DES / 3DES)**：支持 AES、DES、TripleDES、RC4，自定义 Key/IV/Padding 与 CBC/ECB 工作模式。
- **RSA 密钥对与非对称加密**：纯前端生成 1024/2048 位 RSA 密钥对，支持公钥加密、私钥解密。
- **随机强密码 & UUID 生成器**：生成高熵值密码、UUID v4、NanoID，提供密码安全强度量化检测。

### 4. 网络与运维 (Network & DevOps)
- **Cron 表达式生成与解释**：图形化多维度字段配置、5/6/7 位多标准兼容、自然语言中文语义解读、未来执行计划预测。
- **Unix 时间戳转换器**：秒/毫秒时间戳与北京时间、UTC、ISO-8601 互转，支持当前时间动态走字。
- **正则表达式在线测试**：实时高亮匹配、捕获分组提取、内置常用正则速查清单（手机、邮箱、身份证等）。
- **IP 地址与子网掩码计算**：IPv4 CIDR 转换、可用主机范围、广播地址、网络地址精确推算。
- **cURL 命令转多语言代码**：解析 cURL 命令，一键生成 JavaScript (Fetch/Axios)、Python Requests、Go 等语言请求脚本。
- **HTTP 状态码速查表**：收录 1xx~5xx 全套标准与扩展状态码，提供语义说明与经典排错处置建议。

### 5. 图形与前端开发 (Graphics & Web Dev)
- **二维码生成与解析识别**：支持纠错等级配置、前景色/背景色调整、PNG/SVG 导出及拖拽识别解析。
- **图片格式转换、压缩与编辑**：纯前端本地处理，支持 ICO 多分辨率图标包、PNG、JPG、WebP、AVIF、BMP、SVG 转换与体积质量压缩。
- **颜色转换与调色板**：HEX、RGB、HSL、HSV 无损转换，WCAG 2.1 无障碍色彩对比度校验与色阶阶梯生成。
- **CSS 渐变与阴影生成器**：可视化线性/径向多色标渐变调节、弥散投影调试并生成 CSS 代码。
- **文本字数统计与命名转换**：字符/汉字/单词/行数统计，camelCase、snake_case、kebab-case、PascalCase 一键转换。
- **贝塞尔曲线缓动调试**：Cubic Bezier 交互调节，动态预览缓动动效与回弹参数导出。
- **CSS Grid & Flexbox 布局设计器**：矩阵式可视化拖拉布局，导出标准 CSS 与 Tailwind 实用类。
- **SVG 矢量编辑与代码提取**：实时预览矢量图形、SVG 格式化与 React JSX 组件提取。
- **SVG 页面分割波浪生成器**：动态生成流线型贝塞尔波浪曲线分割条，直接生成前端可用代码。

---

## 🚀 快速开始 (Getting Started)

### 依赖环境
- Node.js 18.x 或更高版本
- npm / pnpm / yarn

### 本地开发
```bash
# 1. 克隆代码仓库并进入项目目录
cd devkit

# 2. 安装项目依赖
npm install

# 3. 启动本地开发服务 (默认监听 3000 端口)
npm run dev
```

打开浏览器访问 `http://localhost:3000` 即可使用。

### 生产打包
```bash
npm run build
```
打包产物将输出至 `dist/` 目录，同时自动生成 PWA Service Worker 及 `public/version.json` 版本元数据文件。

---

## 📁 目录结构 (Project Structure)

```text
├── public/                 # 静态资源与构建元数据 (favicon, icons, version.json)
├── scripts/                # 构建脚本与自定义 Vite 插件
│   └── plugins/
│       └── versionPlugin.ts # 打包时自动生成 version.json 的 Vite 插件
├── src/
│   ├── components/         # 公共 UI 组件与布局结构
│   │   ├── common/         # 通用组件 (UpdateNotifier, Toast, Modals)
│   │   └── layout/         # 顶部导航、侧边导航栏、命令面板等
│   ├── context/            # 全局 React Context (主题、收藏、历史状态)
│   ├── tools/              # 业务工具实现目录 (按模块归类)
│   │   ├── format/         # JSON, SQL, XML, Diff
│   │   ├── encode/         # Base64, URL, JWT, HTML, Unicode
│   │   ├── crypto/         # Hash, Symmetric, RSA, Password
│   │   ├── devops/         # Cron, Timestamp, Regex, Subnet, Curl, HttpStatus
│   │   ├── graphic/        # QR, ImageStudio, Color, CSS, SVG, Curve, Layout
│   │   └── registry.ts     # 全量工具注册表与元数据配置
│   ├── types.ts            # 全局 TypeScript 类型定义
│   ├── App.tsx             # 应用主入口与路由分发
│   ├── main.tsx            # React 挂载点
│   └── index.css           # Tailwind CSS 入口配置
├── vite.config.ts          # Vite 配置文件
├── tsconfig.json           # TypeScript 编译配置
├── PRD.md                  # 详细产品需求文档
└── README.md               # 项目介绍文档
```

---

## 📄 开源许可 (License)

本项目基于 [MIT License](LICENSE) 协议开源。
