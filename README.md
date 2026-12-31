# DevKit

**English** | [简体中文](README_CN.md)

**Zero-Backend. Offline-First. Built for Engineers.**  
A fast, client-side developer toolkit featuring 29 tools across 5 categories, offline PWA support, and multilingual UI (`English`, `简体中文`, `日本語`).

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
| DevKit  |  Cmd/Ctrl+K Search  |  Language / 6 Themes / Dark / Glass / Log |
+-----------------+---------------------------------------------------------+
| Favorites       |                                                         |
| Format (4)      |   Client-side workspace (29 lazy-loaded tools)          |
| Encode (5)      |   JSON · SQL · JWT · AES/RSA · Cron · Regex · CIDR      |
| Crypto (4)      |   QR Studio · Image Studio · Colors · Curve Fitting     |
| DevOps (6)      |                                                         |
| Graphics (10)   |   Zero uploads · Offline PWA · Seamless update notice   |
+-----------------+---------------------------------------------------------+
```

---

## ✨ Key Features

- **100% Client-Side Privacy**: All JSON, SQL, JWT, keys, and images are processed locally in your browser. Nothing is uploaded.
- **Multilingual UI (EN / ZH / JA)**: Auto-detects browser language on first visit, remembers your selection in `localStorage`, and falls back to English.
- **Offline-Ready PWA**: Powered by Vite PWA (Workbox) with automatic update detection and full changelog history via `versionPlugin` and `UpdateNotifier`.
- **Unified Headless UI Layer**: Reusable UI primitives wrapped around `@headlessui/react` v2 in `src/components/ui/` with keyboard navigation and ARIA semantics.
- **Responsive Main Thread**: All 29 tools are code-split via `React.lazy`. Regex runs inside a cancellable Web Worker, and RSA key generation prefers the native Web Crypto API.
- **Flexible QR Code Studio**: 17 artistic SVG presets, custom foreground/background image galleries, transparent export, rotation & outer margin, custom logo shaping/plates/outlines, 6 scene templates, styled text overlays, unified `128–1024 px` size combobox, and local decoding.
- **Themes & Accessibility**: 6 accent palettes, Light/Dark mode, optional glass surface, and respect for `prefers-reduced-motion` and `prefers-reduced-transparency`.

---

## 🧰 Tools (29)

| Category | Tools |
| :--- | :--- |
| **Format & Transform (4)** | JSON Formatter, SQL Formatter, XML / HTML Formatter, Text & Code Diff |
| **Encode & Decode (5)** | Base64 Converter, URL Encoder & Parser, JWT Debugger, HTML Entity Encoder, Unicode / UTF-8 / ASCII |
| **Crypto & Security (4)** | Hash Calculator (MD5/SHA/HMAC), Symmetric Crypto (AES/DES/3DES/RC4), RSA Keygen & Crypto, Password & UUID Generator |
| **Network & DevOps (6)** | Cron Expression Tool, Unix Timestamp Converter, Regex Tester, IP / CIDR Subnet Calculator, cURL to Code, HTTP Status Codes |
| **Graphics & Web (10)** | QR Code Studio, Image Studio, Color & Palette, CSS Gradient & Shadow, Text Stats & Case, Bezier Easing, CSS Grid & Flexbox, SVG Studio, SVG Wave Generator, Curve Fitting Solver |

> See [PRD.md](PRD.md) for detailed interaction rules, edge cases, and acceptance criteria.

---

## 🚀 Quick Start

### Prerequisites
- Node.js >= 20 (`npm` or `bun`)

### Development

```bash
git clone <your-repo-url>
cd <repo-dir>
npm install
npm run dev
```

Open `http://localhost:3000`.

### Lint & Build

```bash
npm run lint
npm run build
npm run preview
```

Production builds output to `docs/` (`base: './'` + `HashRouter`) with `docs/version.json` and `docs/.nojekyll`. In GitHub **Settings → Pages → Build and deployment**, select `/docs` as the source folder.

---

## 🛠️ Tech Stack

| Area | Stack |
| :--- | :--- |
| **Framework & Routing** | React 19, TypeScript 7, React Router v7 (`HashRouter`) |
| **Build & Offline** | Vite 8, `vite-plugin-pwa` (Workbox), custom `versionPlugin` |
| **Styling & UI** | Tailwind CSS v4, Headless UI v2 (`@headlessui/react`), Lucide Icons, Motion |
| **i18n** | Zero-dependency typed dictionary (`src/i18n/`: `en`, `zh`, `ja`) |
| **Core Libraries** | `crypto-js`, `jsencrypt`, `sql-formatter`, `diff`, `dayjs`, `qrcode`, `jsqr` |

---

## 📁 Project Structure

```text
├── changelogs/                  # Version release notes (v1.0.0.md ~ v1.2.0.md)
├── docs/                        # Production build output (GitHub Pages source)
├── public/                      # Static assets and icons
├── scripts/plugins/             # Custom Vite plugin (versionPlugin.ts)
├── src/
│   ├── components/
│   │   ├── ui/                  # Headless UI v2 primitives (domain-agnostic)
│   │   ├── common/              # Shared app components (ToolLayout, UpdateNotifier, ErrorBoundary)
│   │   └── layout/              # Shell components (Header, Sidebar, CommandPalette, AppLoader)
│   ├── context/                 # Global state (locale, theme, favorites, toasts)
│   ├── i18n/                    # EN / ZH / JA dictionaries, tool maps & browser detection
│   ├── hooks/                   # Reusable React hooks
│   ├── tools/                   # 29 lazy-loaded tools & registry.ts
│   ├── utils/                   # Pure algorithms & renderers (QR renderer/gallery/decoder, curve fit)
│   ├── App.tsx                  # App entry and route switch
│   └── index.css                # Tailwind CSS v4 & design tokens
├── vite.config.ts               # Vite, PWA & GitHub Pages config
├── package.json                 # Single source of truth for version & deps
├── PRD.md                       # Product requirements document
├── README.md                    # English documentation
└── README_CN.md                 # Simplified Chinese documentation
```

---

## 🗺️ Roadmap

- [x] **v1.0**: Core 5-category toolkit, dark/light themes, `Cmd/Ctrl + K` command palette
- [x] **v1.1**: Image Studio, Curve Fitting Solver, PWA offline mode & auto-update notice
- [x] **v1.2**: Audit hardening (Web Worker Regex, Web Crypto RSA, SVG sanitization), GitHub Pages `docs/`, Headless UI layer, expanded QR Studio (17 presets, image galleries, logo effects, 6 scenes, text overlays), and EN/ZH/JA i18n
- [ ] **v1.3+**: Full tool-body translations, Worker-powered large diff, cURL to Postman, local mock data generator

---

## 📄 Contributing & License

Issues and pull requests are welcome. Register new tools in `src/tools/registry.ts`, add localized metadata in `src/i18n/tools.ts`, reuse primitives from `src/components/ui/`, and keep `package.json` and `changelogs/v*.md` in sync on release.  
Licensed under the **MIT License**.
