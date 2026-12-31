import type { Locale } from './types';
import { pickLocale } from './index';
import type {
  QrBodyShape,
  QrCenterIconType,
  QrEyeInnerShape,
  QrEyeOuterShape,
  QrFillMode,
  QrFrameStyle,
  QrLogoShape,
  QrTextEffect,
  QrTextFontKey,
} from '../utils/qrStyleRenderer';

type LocalizedTuple = [en: string, zh: string, ja: string];

function pickTuple(locale: Locale, tuple: LocalizedTuple | undefined, fallback: string): string {
  if (!tuple) return fallback;
  return pickLocale(locale, tuple[0], tuple[1], tuple[2]);
}

const PRESET_NAMES: Record<string, LocalizedTuple> = {
  classic: ['Classic Mono', '经典黑白', 'クラシック'],
  'cyan-fingerprint': ['Cyan Dots', '青环圆点', 'シアンドット'],
  'chinese-diamond': ['Fret Diamond', '回纹菱格', '雷文ダイヤ'],
  'eco-bubble': ['Eco Bubble', '生态气泡', 'エコバブル'],
  'prism-liquid': ['Prism Liquid', '棱彩液态', 'プリズム液体'],
  'crimson-pop': ['Crimson Pop', '赤夜波普', 'クリムゾン'],
  'amber-bubble': ['Amber Glow', '炽焰琥珀', 'アンバー'],
  'stamp-classic': ['Stamp Grid', '邮票方格', 'スタンプ'],
  'honeycomb-teal': ['Honeycomb Teal', '蜂巢六边', 'ハニカム'],
  'diagonal-slash': ['Diagonal Slash', '斜纹折线', 'スラッシュ'],
  'azure-signal': ['Azure Signal', '曜蓝星点', 'アズール'],
  'cobalt-facet': ['Cobalt Facet', '深蓝切面', 'コバルト'],
  'emerald-dot': ['Emerald Fade', '翡翠渐变', 'エメラルド'],
  'sunset-dot': ['Sunset Ripple', '暖橘波纹', 'サンセット'],
  'sparkle-teal': ['Sparkle Teal', '星芒碧蓝', 'スパークル'],
  'prism-grid': ['Prism Grid', '棱彩方格', 'プリズム'],
  'stamp-capsule': ['Stamp Capsule', '邮票胶囊', 'カプセル'],
};

const FONT_LABELS: Record<QrTextFontKey, LocalizedTuple> = {
  system: ['System Default', '系统默认', 'システム既定'],
  sans: ['Modern Sans', '现代无衬线', 'モダンサンズ'],
  serif: ['Classic Serif', '典雅衬线', 'セリフ体'],
  kaiti: ['KaiTi Script', '楷体 (KaiTi)', '楷書体 (KaiTi)'],
  heiti: ['Display Bold', '醒目黑体', '極太ゴシック'],
  mono: ['Monospace', '等宽代码', '等幅フォント'],
};

const BODY_SHAPE_LABELS: Record<QrBodyShape, LocalizedTuple> = {
  square: ['Square', '方格', '四角'],
  dot: ['Dots', '圆点', 'ドット'],
  bubble: ['Bubble', '气泡', 'バブル'],
  diamond: ['Diamond', '菱格', 'ダイヤ'],
  'rounded-bar': ['Capsule', '胶囊', 'カプセル'],
  hex: ['Hex', '蜂巢', '六角'],
  slash: ['Slash', '斜纹', '斜線'],
  sparkle: ['Sparkle', '星芒', '星芒'],
};

const EYE_OUTER_LABELS: Record<QrEyeOuterShape, LocalizedTuple> = {
  square: ['Square', '直角', '直角'],
  rounded: ['Rounded', '圆角', '角丸'],
  circle: ['Circle', '正圆', '正円'],
  leaf: ['Leaf', '叶形', 'リーフ'],
};

const EYE_INNER_LABELS: Record<QrEyeInnerShape, LocalizedTuple> = {
  square: ['Square', '方形', '四角'],
  circle: ['Circle', '圆形', '円形'],
  leaf: ['Leaf', '叶形', 'リーフ'],
  chamfer: ['Chamfer', '切角', '面取り'],
};

const FRAME_LABELS: Record<QrFrameStyle, LocalizedTuple> = {
  none: ['None', '无边框', 'なし'],
  stamp: ['Stamp', '邮票锯齿', '切手枠'],
  'corner-fret': ['Corner Fret', '回纹边角', '隅飾り'],
  'dashed-rings': ['Dashed Ring', '虚线圆环', '破線枠'],
};

const FILL_LABELS: Record<QrFillMode, LocalizedTuple> = {
  solid: ['Solid', '纯色', '単色'],
  linear: ['Linear', '线性渐变', '線形'],
  radial: ['Radial', '径向渐变', '放射'],
  faceted: ['Faceted', '多面几何', '多面'],
  prism: ['Prism', '棱彩斜切', 'プリズム'],
};

const CENTER_ICON_LABELS: Record<QrCenterIconType, LocalizedTuple> = {
  none: ['None', '无图标', 'なし'],
  fingerprint: ['Print', '指纹', '指紋'],
  home: ['Home', '主页', 'ホーム'],
  wallet: ['Wallet', '钱包', '財布'],
  signal: ['Signal', '信号', '電波'],
  bag: ['Bag', '购物袋', 'バッグ'],
  globe: ['Globe', '地球', '地球'],
  sparkles: ['Star', '星芒', 'スター'],
  custom: ['Custom', '自定义', 'カスタム'],
};

const LOGO_SHAPE_LABELS: Record<QrLogoShape, LocalizedTuple> = {
  original: ['Original', '原图', '原画'],
  rect: ['Square', '矩形', '矩形'],
  rounded: ['Rounded', '圆角', '角丸'],
  circle: ['Circle', '圆形', '円形'],
};

const TEXT_EFFECT_LABELS: Record<QrTextEffect, LocalizedTuple> = {
  none: ['Plain', '纯净无效果', 'なし'],
  'white-bg': ['White Badge', '白底徽章', '白背景バッジ'],
  stroke: ['White Outline', '白色描边', '白縁取り'],
  shadow: ['Soft Shadow', '柔和阴影', 'ドロップシャドウ'],
};

const GALLERY_ASSET_NAMES: Record<string, LocalizedTuple> = {
  'fg-aurora': ['Aurora Cyan', '极光青蓝', 'オーロラシアン'],
  'fg-sunset': ['Sunset Neon', '落日霓虹', 'サンセットネオン'],
  'fg-forest': ['Emerald Woods', '翡翠林影', 'エメラルド'],
  'fg-carbon': ['Carbon Mesh', '碳纤几何', 'カーボン'],
  'fg-lava': ['Lava Amber', '熔岩赤橙', 'ラヴァオレンジ'],
  'fg-violet': ['Nebula Violet', '星河紫雾', 'ネビュラバイオレット'],
  'fg-stripes': ['Pop Stripes', '波普彩带', 'ポップストライプ'],
  'fg-gold': ['Obsidian Gold', '黑金质感', 'ブラックゴールド'],
  'bg-glacier': ['Glacier Mist', '冰川雾白', 'グレイシャー'],
  'bg-washi': ['Washi Cream', '和纸米白', '和紙クリーム'],
  'bg-dots': ['Minimal Dots', '极简点阵', 'ミニマルドット'],
  'bg-mint': ['Mint Glow', '薄荷柔光', 'ミントグロウ'],
  'bg-sakura': ['Sakura Blush', '樱花淡粉', 'さくらピンク'],
  'bg-cream': ['Warm Cream', '暖阳奶油', 'ウォームクリーム'],
  'bg-grid': ['Blueprint Grid', '蓝图方格', 'ブループリント'],
  'bg-midnight': ['Midnight Glow', '暗夜微光', 'ミッドナイト'],
};

const SCENE_TEMPLATES_I18N: Record<
  string,
  { name: LocalizedTuple; description: LocalizedTuple; text: LocalizedTuple }
> = {
  none: {
    name: ['Clean QR', '纯净码', 'プレーン'],
    description: ['No card frame', '无情景卡片', 'フレームなし'],
    text: ['', '', ''],
  },
  'scan-card': {
    name: ['Minimal Card', '极简卡片', 'ミニマルカード'],
    description: ['Rounded soft card', '圆角留白卡片', '角丸余白カード'],
    text: ['Scan for details', '扫一扫查看详情', 'スキャンして詳細表示'],
  },
  'wechat-card': {
    name: ['Contact Badge', '名片社群', '連絡カード'],
    description: ['Top pill header', '柔和顶部胶囊条', '上部ピルバー付き'],
    text: ['Scan to connect', '扫码添加联系', 'スキャンして連絡'],
  },
  'payment-badge': {
    name: ['Quick Stand', '快捷立牌', 'スタンド'],
    description: ['Bold header poster', '醒目顶栏海报', '強調ヘッダー'],
    text: ['Scan to explore', '欢迎扫码体验', 'スキャンして体験'],
  },
  'wifi-card': {
    name: ['Wi-Fi Card', 'Wi-Fi 牌', 'Wi-Fi カード'],
    description: ['Network guide card', '无线接入引导卡', '接続ガイドカード'],
    text: ['Scan to join Wi-Fi', '扫码连接 Wi-Fi', 'Wi-Fi に接続'],
  },
  'ticket-stub': {
    name: ['Event Ticket', '电子票券', '電子チケット'],
    description: ['Perforated stub', '撕口虚线券面', 'ミシン目付き'],
    text: ['Admit One · E-Ticket', '凭码入场 · 电子票', '入場用電子チケット'],
  },
};

const COLOR_THEME_NAMES: Record<string, LocalizedTuple> = {
  mono: ['Classic Mono', '经典黑白', 'クラシック'],
  blue: ['Tech Blue', '极客蓝', 'テックブルー'],
  emerald: ['Emerald', '翡翠绿', 'エメラルド'],
  amber: ['Amber Gold', '琥珀金', 'アンバー'],
  rose: ['Flame Red', '赤焰红', 'レッド'],
  violet: ['Neon Violet', '霓虹紫', 'バイオレット'],
};

const DECODE_SAMPLE_LABELS: Record<string, LocalizedTuple> = {
  'sample-url': ['URL · Classic', '网址 · 经典', 'URL · 標準'],
  'sample-emerald': ['URL · Emerald', '网址 · 翡翠', 'URL · 翡翠'],
  'sample-wifi': ['Wi-Fi · Dots', 'Wi-Fi · 圆点', 'Wi-Fi · ドット'],
  'sample-json': ['JSON · Stamp', 'JSON · 邮票', 'JSON · 切手'],
};

export const getQrPresetName = (locale: Locale, id: string, fallback: string) =>
  pickTuple(locale, PRESET_NAMES[id], fallback);

export const getQrFontLabel = (locale: Locale, key: QrTextFontKey, fallback: string) =>
  pickTuple(locale, FONT_LABELS[key], fallback);

export const getQrBodyShapeLabel = (locale: Locale, id: QrBodyShape) =>
  pickTuple(locale, BODY_SHAPE_LABELS[id], id);

export const getQrEyeOuterLabel = (locale: Locale, id: QrEyeOuterShape) =>
  pickTuple(locale, EYE_OUTER_LABELS[id], id);

export const getQrEyeInnerLabel = (locale: Locale, id: QrEyeInnerShape) =>
  pickTuple(locale, EYE_INNER_LABELS[id], id);

export const getQrFrameLabel = (locale: Locale, id: QrFrameStyle) =>
  pickTuple(locale, FRAME_LABELS[id], id);

export const getQrFillLabel = (locale: Locale, id: QrFillMode) =>
  pickTuple(locale, FILL_LABELS[id], id);

export const getQrCenterIconLabel = (locale: Locale, id: QrCenterIconType) =>
  pickTuple(locale, CENTER_ICON_LABELS[id], id);

export const getQrLogoShapeLabel = (locale: Locale, id: QrLogoShape) =>
  pickTuple(locale, LOGO_SHAPE_LABELS[id], id);

export const getQrTextEffectLabel = (locale: Locale, id: QrTextEffect) =>
  pickTuple(locale, TEXT_EFFECT_LABELS[id], id);

export const getQrGalleryAssetName = (locale: Locale, id: string, fallback: string) =>
  pickTuple(locale, GALLERY_ASSET_NAMES[id], fallback);

export const getQrSceneTemplateCopy = (
  locale: Locale,
  id: string,
  fallback: { name: string; description: string; text: string }
) => {
  const entry = SCENE_TEMPLATES_I18N[id];
  if (!entry) return fallback;
  return {
    name: pickTuple(locale, entry.name, fallback.name),
    description: pickTuple(locale, entry.description, fallback.description),
    text: pickTuple(locale, entry.text, fallback.text),
  };
};

export const getQrColorThemeName = (locale: Locale, id: string, fallback: string) =>
  pickTuple(locale, COLOR_THEME_NAMES[id], fallback);

export const getQrDecodeSampleLabel = (locale: Locale, id: string, fallback: string) =>
  pickTuple(locale, DECODE_SAMPLE_LABELS[id], fallback);
