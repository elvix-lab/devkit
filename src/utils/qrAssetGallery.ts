import type { QrSceneStyle, QrTextConfig } from './qrStyleRenderer';

export interface QrGalleryAsset {
  id: string;
  name: string;
  category: 'gradient' | 'pattern' | 'paper';
  dataUrl: string;
}

export interface QrSceneTemplate {
  id: string;
  name: string;
  description: string;
  sceneStyle: QrSceneStyle;
  sceneAccentColor: string;
  text: Partial<QrTextConfig>;
}

function encodeSvgDataUrl(svg: string): string {
  const utf8Bytes = new TextEncoder().encode(svg);
  let binary = '';
  for (let i = 0; i < utf8Bytes.length; i++) {
    binary += String.fromCharCode(utf8Bytes[i]);
  }
  const base64 =
    typeof btoa === 'function'
      ? btoa(binary)
      : Buffer.from(utf8Bytes).toString('base64');
  return `data:image/svg+xml;base64,${base64}`;
}

export const QR_FOREGROUND_GALLERY: QrGalleryAsset[] = [
  {
    id: 'fg-aurora',
    name: '极光青蓝',
    category: 'gradient',
    dataUrl: encodeSvgDataUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0284c7"/><stop offset="48%" stop-color="#06b6d4"/><stop offset="100%" stop-color="#0f766e"/></linearGradient></defs><rect width="200" height="200" fill="url(#g)"/><circle cx="40" cy="40" r="70" fill="#22d3ee" opacity="0.28"/><circle cx="170" cy="150" r="80" fill="#10b981" opacity="0.24"/></svg>`
    ),
  },
  {
    id: 'fg-sunset',
    name: '落日霓虹',
    category: 'gradient',
    dataUrl: encodeSvgDataUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e11d48"/><stop offset="50%" stop-color="#ea580c"/><stop offset="100%" stop-color="#7c3aed"/></linearGradient></defs><rect width="200" height="200" fill="url(#g)"/><polygon points="0,140 120,0 200,0 200,90 80,200 0,200" fill="#fb7185" opacity="0.18"/></svg>`
    ),
  },
  {
    id: 'fg-forest',
    name: '翡翠林影',
    category: 'gradient',
    dataUrl: encodeSvgDataUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#047857"/><stop offset="55%" stop-color="#059669"/><stop offset="100%" stop-color="#0f766e"/></linearGradient></defs><rect width="200" height="200" fill="url(#g)"/><circle cx="155" cy="40" r="65" fill="#34d399" opacity="0.22"/><circle cx="30" cy="165" r="75" fill="#065f46" opacity="0.35"/></svg>`
    ),
  },
  {
    id: 'fg-carbon',
    name: '碳纤几何',
    category: 'pattern',
    dataUrl: encodeSvgDataUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="#0f172a"/><defs><pattern id="p" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#1e293b"/><rect x="10" y="10" width="10" height="10" fill="#1e293b"/><rect x="10" width="10" height="10" fill="#0f172a"/><rect y="10" width="10" height="10" fill="#020617"/></pattern></defs><rect width="200" height="200" fill="url(#p)"/><linearGradient id="shine" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#38bdf8" opacity="0.22"/><stop offset="100%" stop-color="#0f172a" opacity="0"/></linearGradient><rect width="200" height="200" fill="url(#shine)"/></svg>`
    ),
  },
  {
    id: 'fg-lava',
    name: '熔岩赤橙',
    category: 'gradient',
    dataUrl: encodeSvgDataUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs><linearGradient id="g" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#991b1b"/><stop offset="50%" stop-color="#dc2626"/><stop offset="100%" stop-color="#d97706"/></linearGradient></defs><rect width="200" height="200" fill="url(#g)"/><circle cx="140" cy="60" r="65" fill="#fbbf24" opacity="0.2"/></svg>`
    ),
  },
  {
    id: 'fg-violet',
    name: '星河紫雾',
    category: 'gradient',
    dataUrl: encodeSvgDataUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#312e81"/><stop offset="50%" stop-color="#6d28d9"/><stop offset="100%" stop-color="#be185d"/></linearGradient></defs><rect width="200" height="200" fill="url(#g)"/><circle cx="50" cy="145" r="70" fill="#818cf8" opacity="0.22"/><circle cx="160" cy="45" r="55" fill="#f472b6" opacity="0.2"/></svg>`
    ),
  },
  {
    id: 'fg-stripes',
    name: '波普彩带',
    category: 'pattern',
    dataUrl: encodeSvgDataUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="#1d4ed8"/><g transform="rotate(-35 100 100)"><rect x="-100" y="-40" width="400" height="36" fill="#0f766e"/><rect x="-100" y="16" width="400" height="36" fill="#0284c7"/><rect x="-100" y="72" width="400" height="36" fill="#4f46e5"/><rect x="-100" y="128" width="400" height="36" fill="#be123c"/><rect x="-100" y="184" width="400" height="36" fill="#0e7490"/></g></svg>`
    ),
  },
  {
    id: 'fg-gold',
    name: '黑金质感',
    category: 'gradient',
    dataUrl: encodeSvgDataUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1c1917"/><stop offset="40%" stop-color="#78350f"/><stop offset="68%" stop-color="#b45309"/><stop offset="100%" stop-color="#292524"/></linearGradient></defs><rect width="200" height="200" fill="url(#g)"/><line x1="0" y1="40" x2="200" y2="160" stroke="#fbbf24" stroke-width="18" opacity="0.16"/><line x1="0" y1="100" x2="200" y2="200" stroke="#f59e0b" stroke-width="10" opacity="0.12"/></svg>`
    ),
  },
];

export const QR_BACKGROUND_GALLERY: QrGalleryAsset[] = [
  {
    id: 'bg-glacier',
    name: '冰川雾白',
    category: 'gradient',
    dataUrl: encodeSvgDataUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f0f9ff"/><stop offset="55%" stop-color="#ffffff"/><stop offset="100%" stop-color="#e0f2fe"/></linearGradient></defs><rect width="240" height="240" fill="url(#g)"/><circle cx="30" cy="210" r="85" fill="#bae6fd" opacity="0.35"/><circle cx="220" cy="25" r="70" fill="#a5f3fc" opacity="0.28"/></svg>`
    ),
  },
  {
    id: 'bg-washi',
    name: '和纸米白',
    category: 'paper',
    dataUrl: encodeSvgDataUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><rect width="240" height="240" fill="#faf6ee"/><circle cx="48" cy="60" r="95" fill="#f5ead4" opacity="0.55"/><circle cx="200" cy="180" r="90" fill="#efe3c9" opacity="0.45"/><path d="M0 90 Q120 70 240 105" stroke="#e5d5b7" stroke-width="1" fill="none" opacity="0.6"/><path d="M0 175 Q110 155 240 190" stroke="#e5d5b7" stroke-width="1" fill="none" opacity="0.5"/></svg>`
    ),
  },
  {
    id: 'bg-dots',
    name: '极简点阵',
    category: 'pattern',
    dataUrl: encodeSvgDataUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><rect width="240" height="240" fill="#f8fafc"/><defs><pattern id="d" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="8" cy="8" r="1.2" fill="#cbd5e1"/></pattern></defs><rect width="240" height="240" fill="url(#d)"/></svg>`
    ),
  },
  {
    id: 'bg-mint',
    name: '薄荷柔光',
    category: 'gradient',
    dataUrl: encodeSvgDataUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ecfdf5"/><stop offset="55%" stop-color="#ffffff"/><stop offset="100%" stop-color="#ccfbf1"/></linearGradient></defs><rect width="240" height="240" fill="url(#g)"/><circle cx="205" cy="200" r="78" fill="#99f6e4" opacity="0.28"/></svg>`
    ),
  },
  {
    id: 'bg-sakura',
    name: '樱花淡粉',
    category: 'gradient',
    dataUrl: encodeSvgDataUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff1f2"/><stop offset="60%" stop-color="#ffffff"/><stop offset="100%" stop-color="#fce7f3"/></linearGradient></defs><rect width="240" height="240" fill="url(#g)"/><circle cx="38" cy="36" r="65" fill="#fecdd3" opacity="0.3"/><circle cx="206" cy="212" r="75" fill="#fbcfe8" opacity="0.26"/></svg>`
    ),
  },
  {
    id: 'bg-cream',
    name: '暖阳奶油',
    category: 'gradient',
    dataUrl: encodeSvgDataUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fffbeb"/><stop offset="100%" stop-color="#fef3c7"/></linearGradient></defs><rect width="240" height="240" fill="url(#g)"/><circle cx="190" cy="48" r="62" fill="#fde68a" opacity="0.3"/></svg>`
    ),
  },
  {
    id: 'bg-grid',
    name: '蓝图方格',
    category: 'pattern',
    dataUrl: encodeSvgDataUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><rect width="240" height="240" fill="#f8fafc"/><defs><pattern id="gr" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M 20 0 L 0 0 0 20" fill="none" stroke="#dbeafe" stroke-width="1"/></pattern></defs><rect width="240" height="240" fill="url(#gr)"/></svg>`
    ),
  },
  {
    id: 'bg-midnight',
    name: '暗夜微光',
    category: 'gradient',
    dataUrl: encodeSvgDataUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0f172a"/><stop offset="100%" stop-color="#1e293b"/></linearGradient></defs><rect width="240" height="240" fill="url(#g)"/><circle cx="185" cy="45" r="85" fill="#06b6d4" opacity="0.16"/><circle cx="40" cy="195" r="80" fill="#8b5cf6" opacity="0.14"/></svg>`
    ),
  },
];

export const QR_SCENE_TEMPLATES: QrSceneTemplate[] = [
  {
    id: 'none',
    name: '纯净码',
    description: '无情景卡片',
    sceneStyle: 'none',
    sceneAccentColor: '#0f172a',
    text: { content: '' },
  },
  {
    id: 'scan-card',
    name: '极简卡片',
    description: '圆角留白卡片',
    sceneStyle: 'scan-card',
    sceneAccentColor: '#0f172a',
    text: {
      content: '扫一扫查看详情',
      position: 'bottom',
      effect: 'none',
      fontFamily: 'system',
      fontSize: 22,
      color: '#0f172a',
    },
  },
  {
    id: 'wechat-card',
    name: '名片社群',
    description: '柔和顶部胶囊条',
    sceneStyle: 'wechat-card',
    sceneAccentColor: '#059669',
    text: {
      content: '扫码添加联系',
      position: 'bottom',
      effect: 'none',
      fontFamily: 'system',
      fontSize: 22,
      color: '#065f46',
    },
  },
  {
    id: 'payment-badge',
    name: '快捷立牌',
    description: '醒目顶栏海报',
    sceneStyle: 'payment-badge',
    sceneAccentColor: '#0284c7',
    text: {
      content: '欢迎扫码体验',
      position: 'bottom',
      effect: 'none',
      fontFamily: 'heiti',
      fontSize: 24,
      color: '#0f172a',
    },
  },
  {
    id: 'wifi-card',
    name: 'Wi-Fi 牌',
    description: '无线接入引导卡',
    sceneStyle: 'wifi-card',
    sceneAccentColor: '#0891b2',
    text: {
      content: '扫码连接 Wi-Fi',
      position: 'bottom',
      effect: 'none',
      fontFamily: 'system',
      fontSize: 22,
      color: '#0e7490',
    },
  },
  {
    id: 'ticket-stub',
    name: '电子票券',
    description: '撕口虚线券面',
    sceneStyle: 'ticket-stub',
    sceneAccentColor: '#7c3aed',
    text: {
      content: '凭码入场 · 电子票',
      position: 'bottom',
      effect: 'none',
      fontFamily: 'serif',
      fontSize: 21,
      color: '#4c1d95',
    },
  },
];
