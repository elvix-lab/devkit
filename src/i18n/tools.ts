import type { Locale } from './types';
import type { ToolCategory, ToolItem } from '../types';
import { translate } from './index';

interface LocalizedEntry {
  name: string;
  description: string;
}

const CATEGORY_TEXT: Record<string, Partial<Record<Locale, LocalizedEntry>>> = {
  format: {
    en: {
      name: 'Format & Transform',
      description: 'JSON, SQL, XML/HTML formatting, validation, and diffing',
    },
    zh: {
      name: '格式化与转换',
      description: 'JSON、SQL、XML/HTML 格式化校验与代码对比',
    },
    ja: {
      name: '整形・変換',
      description: 'JSON・SQL・XML/HTML の整形、検証、差分比較',
    },
  },
  encode: {
    en: {
      name: 'Encode & Decode',
      description: 'Base64, URL, JWT, HTML entities, and character encodings',
    },
    zh: {
      name: '编解码与转换',
      description: 'Base64、URL、JWT、HTML 实体及字符集转换',
    },
    ja: {
      name: 'エンコード・デコード',
      description: 'Base64・URL・JWT・HTML 実体参照・文字コード変換',
    },
  },
  crypto: {
    en: {
      name: 'Crypto & Security',
      description: 'MD5/SHA hashing, AES/DES encryption, RSA, and password generation',
    },
    zh: {
      name: '密码学与安全',
      description: 'MD5/SHA 哈希、AES/DES 对称加密、RSA 与密码生成',
    },
    ja: {
      name: '暗号・セキュリティ',
      description: 'MD5/SHA ハッシュ、AES/DES 暗号、RSA、パスワード生成',
    },
  },
  devops: {
    en: {
      name: 'Network & DevOps',
      description: 'Cron, timestamps, regex testing, CIDR subnets, and cURL conversion',
    },
    zh: {
      name: '网络与运维',
      description: 'Cron 表达式、时间戳、正则测试、子网计算及 cURL 转换',
    },
    ja: {
      name: 'ネットワーク・運用',
      description: 'Cron、タイムスタンプ、正規表現、CIDR 計算、cURL 変換',
    },
  },
  graphics: {
    en: {
      name: 'Graphics & Web',
      description: 'QR codes, image studio, colors, CSS gradients, SVG, and curve fitting',
    },
    zh: {
      name: '图形与前端开发',
      description: '二维码生成与解析、颜色转换、CSS 渐变与文本统计',
    },
    ja: {
      name: '画像・フロントエンド',
      description: 'QR コード、画像編集、色変換、CSS、SVG、曲線フィット',
    },
  },
};

const TOOL_TEXT: Record<string, Partial<Record<Locale, LocalizedEntry>>> = {
  'json-formatter': {
    en: { name: 'JSON Formatter', description: 'Validate, format, minify, escape, query, and inspect JSON trees' },
    zh: { name: 'JSON 格式化校验', description: 'JSON 校验、格式化、压缩、转义、路径提取与树形预览' },
    ja: { name: 'JSON 整形・検証', description: 'JSON の検証・整形・圧縮・エスケープ・ツリー表示' },
  },
  'sql-formatter': {
    en: { name: 'SQL Formatter', description: 'Format SQL queries, toggle keyword case, and minify to one line' },
    zh: { name: 'SQL 格式化美化', description: '美化 SQL 查询、关键字大小写转换与单行压缩' },
    ja: { name: 'SQL フォーマッター', description: 'SQL クエリの整形、予約語の大文字/小文字変換、圧縮' },
  },
  'xml-html-formatter': {
    en: { name: 'XML / HTML Formatter', description: 'Pretty-print, indent, minify, and clean XML/HTML markup' },
    zh: { name: 'XML / HTML 格式化', description: '格式化并缩进 XML/HTML，支持压缩与空白清理' },
    ja: { name: 'XML / HTML 整形', description: 'XML/HTML のインデント整形、圧縮、空白整理' },
  },
  'code-diff': {
    en: { name: 'Text & Code Diff', description: 'Compare text or code using Myers diff with inline highlights' },
    zh: { name: '代码与文本对比', description: '基于 Myers 算法对比两段文本或代码，高亮增删改差异' },
    ja: { name: 'テキスト・コード差分', description: 'Myers アルゴリズムで追加・削除・変更箇所を強調表示' },
  },
  'base64-converter': {
    en: { name: 'Base64 Converter', description: 'Convert text and images to Base64 or Data URLs with preview' },
    zh: { name: 'Base64 文本与图片转换', description: '文本与 Base64 互转，支持图片生成 Data URL 与预览' },
    ja: { name: 'Base64 変換', description: 'テキスト・画像の Base64 相互変換と Data URL プレビュー' },
  },
  'url-encoder': {
    en: { name: 'URL Encoder & Parser', description: 'Encode/decode URLs and edit query parameters interactively' },
    zh: { name: 'URL 编解码与参数拆解', description: 'URL 编解码，自动拆解并支持在线编辑 Query 参数' },
    ja: { name: 'URL エンコード・解析', description: 'URL のエンコード/デコードとクエリパラメータ編集' },
  },
  'jwt-debugger': {
    en: { name: 'JWT Debugger', description: 'Inspect header, payload, expiration, and verify HMAC signatures' },
    zh: { name: 'JWT 解码与验签调试', description: '拆解 JWT Header/Payload/Signature，支持 HMAC 验签与过期检测' },
    ja: { name: 'JWT デバッガー', description: 'ヘッダー・ペイロード解析、期限確認、HMAC 署名検証' },
  },
  'html-entity': {
    en: { name: 'HTML Entity Encoder', description: 'Escape and unescape HTML entities to prevent XSS issues' },
    zh: { name: 'HTML 实体编码与反编码', description: 'HTML 特殊字符与实体双向转义，防范 XSS 注入' },
    ja: { name: 'HTML 実体参照変換', description: 'HTML 特殊文字のエスケープ・アンエスケープ' },
  },
  'unicode-ascii': {
    en: { name: 'Unicode / UTF-8 / ASCII', description: 'Convert text, Unicode escapes, hex bytes, and view ASCII codes' },
    zh: { name: 'Unicode / UTF-8 / ASCII 转换', description: '文本与 Unicode 编码互转，查看十六进制与 ASCII 码表' },
    ja: { name: 'Unicode / UTF-8 / ASCII', description: 'Unicode・16進数・ASCII コード表の相互変換' },
  },
  'hash-calculator': {
    en: { name: 'Hash Calculator', description: 'Compute MD5, SHA family, RIPEMD-160, and HMAC digests' },
    zh: { name: '哈希散列计算器', description: '计算 MD5、SHA 系列、RIPEMD-160 与 HMAC 摘要' },
    ja: { name: 'ハッシュ計算', description: 'MD5・SHA 系・RIPEMD-160・HMAC ダイジェストを生成' },
  },
  'symmetric-crypto': {
    en: { name: 'Symmetric Crypto', description: 'AES, DES, 3DES, and RC4 encryption with custom key, IV, and mode' },
    zh: { name: '对称加解密 (AES / DES / 3DES)', description: '支持 AES、DES、3DES、RC4，自定义密钥、IV 与加解密模式' },
    ja: { name: '共通鍵暗号 (AES / DES)', description: 'AES・DES・3DES・RC4 暗号化/復号（鍵・IV・モード指定）' },
  },
  'rsa-crypto': {
    en: { name: 'RSA Keygen & Crypto', description: 'Generate 1024/2048-bit RSA keys, encrypt/decrypt, and sign locally' },
    zh: { name: 'RSA 密钥对生成与加解密', description: '本地生成 1024/2048 位 RSA 密钥对，支持加解密与 SHA-256 签验' },
    ja: { name: 'RSA 鍵生成・暗号化', description: '1024/2048 ビット RSA 鍵ペア生成、暗号化・署名検証' },
  },
  'password-generator': {
    en: { name: 'Password & UUID', description: 'Generate high-entropy passwords, UUID v4, and NanoIDs in bulk' },
    zh: { name: '随机强密码 & UUID 生成器', description: '批量生成高熵随机密码、UUID v4 与 NanoID，支持强度检测' },
    ja: { name: 'パスワード・UUID 生成', description: '安全なパスワード・UUID v4・NanoID を一括生成' },
  },
  'cron-parser': {
    en: { name: 'Cron Expression Tool', description: 'Build, explain, and preview upcoming Cron run times' },
    zh: { name: 'Cron 表达式生成与解释', description: '可视化配置与解释 Cron 表达式，实时推算执行时间' },
    ja: { name: 'Cron 式パーサー', description: 'Cron 式の作成・解説と次回実行時刻のプレビュー' },
  },
  'timestamp-converter': {
    en: { name: 'Timestamp Converter', description: 'Live Unix epoch clock, timezone conversion, and date diffs' },
    zh: { name: 'Unix 时间戳转换器', description: '秒/毫秒时间戳实时滚动，支持多时区转换与时间差计算' },
    ja: { name: 'タイムスタンプ変換', description: 'Unix 秒/ミリ秒・タイムゾーン変換・時間差計算' },
  },
  'regex-tester': {
    en: { name: 'Regex Tester', description: 'Real-time match highlighting, capture groups, replace, and templates' },
    zh: { name: '正则表达式在线测试', description: '正则实时匹配高亮、捕获组提取、替换测试与常用模板库' },
    ja: { name: '正規表現テスター', description: 'リアルタイム一致強調、グループ抽出、置換、定型集' },
  },
  'ip-subnet-calculator': {
    en: { name: 'IP / CIDR Subnet', description: 'Calculate network, broadcast, mask, and host range from IPv4/CIDR' },
    zh: { name: 'IP 地址与子网掩码计算', description: '根据 IPv4 与 CIDR 计算网段、广播地址、掩码与主机范围' },
    ja: { name: 'IP / CIDR サブネット計算', description: 'IPv4/CIDR からネットワーク・ブロードキャスト・範囲を算出' },
  },
  'curl-to-code': {
    en: { name: 'cURL to Code', description: 'Convert cURL commands into Fetch, Axios, Python, Go, and more' },
    zh: { name: 'cURL 转多语言请求代码', description: '解析 cURL 命令，一键生成 Fetch、Axios、Python、Go 等代码' },
    ja: { name: 'cURL コード変換', description: 'cURL から Fetch・Axios・Python・Go などのコードを生成' },
  },
  'http-status': {
    en: { name: 'HTTP Status Codes', description: 'Quick reference for 1xx–5xx status codes and troubleshooting' },
    zh: { name: 'HTTP 状态码速查表', description: '收录 1xx–5xx HTTP 状态码，含语义说明与排错建议' },
    ja: { name: 'HTTP ステータスコード', description: '1xx〜5xx の意味とトラブルシューティング早見表' },
  },
  'qrcode-tool': {
    en: { name: 'QR Code Studio', description: 'Stylized QR generation, custom logos, scenes, batch export, and decoding' },
    zh: { name: '二维码生成与解析识别', description: '高清二维码艺术定制、Logo/背景/情景模板、批量导出与扫码解析' },
    ja: { name: 'QR コードスタジオ', description: 'デザイン QR 生成・ロゴ/背景/シーン・一括出力・読取' },
  },
  'image-studio': {
    en: { name: 'Image Studio', description: 'Local ICO/PNG/JPG/WebP/AVIF/SVG conversion, compression, and editing' },
    zh: { name: '图片格式转换、压缩与编辑', description: '纯本地处理 ICO/PNG/JPG/WebP/AVIF/SVG 互转、压缩与调色' },
    ja: { name: '画像変換・圧縮・編集', description: 'ICO/PNG/JPG/WebP/AVIF/SVG のローカル変換と圧縮' },
  },
  'color-converter': {
    en: { name: 'Color & Palette', description: 'Color space conversion, WCAG/APCA contrast checks, and palette export' },
    zh: { name: '颜色转换与调色板', description: '色值互转、WCAG/APCA 对比度检测与多格式色板导出' },
    ja: { name: 'カラー変換・パレット', description: '色形式変換、WCAG/APCA コントラスト検証、パレット出力' },
  },
  'css-gradient': {
    en: { name: 'CSS Gradient & Shadow', description: 'Visual linear/radial/conic gradients and layered shadows to CSS' },
    zh: { name: 'CSS 渐变与阴影生成器', description: '可视化调节线性/径向/圆锥渐变与多层阴影，一键复制 CSS' },
    ja: { name: 'CSS グラデーション・影', description: '線形/円形/円錐グラデーションと多層シャドウの CSS 生成' },
  },
  'text-inspector': {
    en: { name: 'Text Stats & Case', description: 'Character, CJK, byte, reading-time counts, and code case conversion' },
    zh: { name: '文本字数统计与命名转换', description: '字数、汉字、字节与阅读时长统计，支持多种代码命名转换' },
    ja: { name: '文字数・ケース変換', description: '文字数・バイト数・読了時間集計と命名規則の相互変換' },
  },
  'animation-curve': {
    en: { name: 'Bezier Easing', description: 'Drag cubic-bezier handles, compare motion, and export CSS timing' },
    zh: { name: '动画曲线与贝塞尔缓动', description: '可视化拖拽三次贝塞尔曲线，实时对比缓动效果并导出代码' },
    ja: { name: 'ベジェ曲線イージング', description: 'cubic-bezier の視覚的編集・動き比較・CSS 出力' },
  },
  'css-layout': {
    en: { name: 'CSS Grid & Flexbox', description: 'Design Grid and Flex layouts visually with CSS and Tailwind output' },
    zh: { name: 'CSS 现代布局设计器', description: '可视化设计 CSS Grid 与 Flex 布局，生成 CSS 与 Tailwind 代码' },
    ja: { name: 'CSS Grid / Flex レイアウト', description: 'Grid・Flexbox を視覚的に設計し CSS / Tailwind 出力' },
  },
  'svg-editor': {
    en: { name: 'SVG Studio', description: 'Edit and preview SVG source, format/minify, export JSX or Data URI' },
    zh: { name: 'SVG 矢量图形与代码编辑器', description: 'SVG 源码编辑与实时预览、格式化压缩、JSX 与 Data-URI 导出' },
    ja: { name: 'SVG エディター', description: 'SVG 編集・プレビュー・整形圧縮・JSX / Data URI 出力' },
  },
  'wave-generator': {
    en: { name: 'SVG Wave Generator', description: 'Layered smooth SVG divider waves with live preview and CSS export' },
    zh: { name: 'SVG 页面分割波浪生成器', description: '多层平滑 SVG 分割波浪生成器，支持预览与 SVG/CSS 导出' },
    ja: { name: 'SVG 波形ジェネレーター', description: '多層 SVG 区切り波形を生成し SVG/CSS 形式で出力' },
  },
  'curve-fitting': {
    en: { name: 'Curve Fitting Solver', description: 'Linear, polynomial, exponential, log, Gaussian, and 4PL regression' },
    zh: { name: '曲线拟合与方程求解器', description: '支持线性、多项式、指数、对数、高斯与 4PL 模型曲线拟合及预测' },
    ja: { name: '曲線フィッティング', description: '線形・多項式・指数・対数・ガウス・4PL 回帰と予測' },
  },
};

export function getCategoryText(cat: ToolCategory, locale: Locale): LocalizedEntry {
  const entry = CATEGORY_TEXT[cat.id];
  return entry?.[locale] ?? entry?.en ?? { name: cat.nameEn, description: cat.description };
}

export function getToolText(tool: ToolItem, locale: Locale): LocalizedEntry {
  const entry = TOOL_TEXT[tool.id];
  return entry?.[locale] ?? entry?.en ?? { name: tool.nameEn, description: tool.description };
}

export function getBadgeText(badge: string | undefined, locale: Locale): string | undefined {
  if (!badge) return undefined;
  if (badge === '常用') return translate(locale, 'badge.common');
  if (badge === '高频') return translate(locale, 'badge.hot');
  if (badge === '推荐') return translate(locale, 'badge.recommended');
  return badge;
}
