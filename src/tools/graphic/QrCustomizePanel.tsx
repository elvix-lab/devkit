import React, { useRef, useState } from 'react';
import {
  ImagePlus,
  LayoutTemplate,
  Layers,
  Palette,
  Sparkles,
  Trash2,
  Type,
  Upload,
} from 'lucide-react';
import {
  Button,
  Combobox,
  Modal,
  ModalTitle,
  Select,
  Tabs,
  ToggleSwitch,
  type ComboOption,
  type SelectOption,
} from '../../components/ui';
import {
  DEFAULT_LOGO_OPTIONS,
  DEFAULT_TEXT_CONFIG,
  QR_FONT_MAP,
  type QrBodyShape,
  type QrCenterIconType,
  type QrEyeInnerShape,
  type QrEyeOuterShape,
  type QrFillMode,
  type QrFrameStyle,
  type QrLogoShape,
  type QrStyleConfig,
  type QrTextEffect,
  type QrTextFontKey,
  type QrTextPosition,
} from '../../utils/qrStyleRenderer';
import {
  QR_BACKGROUND_GALLERY,
  QR_FOREGROUND_GALLERY,
  QR_SCENE_TEMPLATES,
  type QrGalleryAsset,
  type QrSceneTemplate,
} from '../../utils/qrAssetGallery';
import { fileToDataUrl } from '../../utils/qrDecoder';
import { useApp } from '../../context/AppContext';
import {
  getQrBodyShapeLabel,
  getQrCenterIconLabel,
  getQrEyeInnerLabel,
  getQrEyeOuterLabel,
  getQrFillLabel,
  getQrFontLabel,
  getQrFrameLabel,
  getQrGalleryAssetName,
  getQrLogoShapeLabel,
  getQrSceneTemplateCopy,
  getQrTextEffectLabel,
} from '../../i18n/qr';

type PanelTab = 'shape' | 'backdrop' | 'logo' | 'scene';

const BODY_SHAPE_IDS: QrBodyShape[] = [
  'square',
  'dot',
  'bubble',
  'diamond',
  'rounded-bar',
  'hex',
  'slash',
  'sparkle',
];

const EYE_OUTER_IDS: QrEyeOuterShape[] = ['square', 'rounded', 'circle', 'leaf'];
const EYE_INNER_IDS: QrEyeInnerShape[] = ['square', 'circle', 'leaf', 'chamfer'];
const FRAME_IDS: QrFrameStyle[] = ['none', 'stamp', 'corner-fret', 'dashed-rings'];
const FILL_IDS: QrFillMode[] = ['solid', 'linear', 'radial', 'faceted', 'prism'];
const CENTER_ICON_IDS: QrCenterIconType[] = [
  'none',
  'fingerprint',
  'home',
  'wallet',
  'signal',
  'bag',
  'globe',
  'sparkles',
];
const LOGO_SHAPE_IDS: QrLogoShape[] = ['original', 'rect', 'rounded', 'circle'];
const TEXT_EFFECT_IDS: QrTextEffect[] = ['none', 'white-bg', 'stroke', 'shadow'];

const SCENE_ACCENT_SWATCHES = ['#0f172a', '#06b6d4', '#059669', '#0284c7', '#7c3aed', '#e11d48', '#d97706'];

const BodyShapeGlyph: React.FC<{ shape: QrBodyShape }> = ({ shape }) => (
  <svg viewBox="0 0 20 20" className="w-4 h-4 shrink-0" fill="currentColor" aria-hidden="true">
    {shape === 'square' && (
      <>
        <rect x="2" y="2" width="6.5" height="6.5" />
        <rect x="11.5" y="2" width="6.5" height="6.5" />
        <rect x="2" y="11.5" width="6.5" height="6.5" />
        <rect x="11.5" y="11.5" width="6.5" height="6.5" />
      </>
    )}
    {shape === 'dot' && (
      <>
        <circle cx="5.5" cy="5.5" r="3" />
        <circle cx="14.5" cy="5.5" r="3" />
        <circle cx="5.5" cy="14.5" r="3" />
        <circle cx="14.5" cy="14.5" r="3" />
      </>
    )}
    {shape === 'bubble' && (
      <>
        <circle cx="6.2" cy="6.2" r="4.1" />
        <circle cx="14.8" cy="6" r="2.6" />
        <circle cx="5.5" cy="14.8" r="2.4" />
        <circle cx="13.8" cy="14.2" r="3.6" />
      </>
    )}
    {shape === 'diamond' && (
      <>
        <polygon points="5.5,1.8 9.2,5.5 5.5,9.2 1.8,5.5" />
        <polygon points="14.5,1.8 18.2,5.5 14.5,9.2 10.8,5.5" />
        <polygon points="5.5,10.8 9.2,14.5 5.5,18.2 1.8,14.5" />
        <polygon points="14.5,10.8 18.2,14.5 14.5,18.2 10.8,14.5" />
      </>
    )}
    {shape === 'rounded-bar' && (
      <>
        <rect x="2" y="3" width="10" height="4.8" rx="2.4" />
        <circle cx="15.8" cy="5.4" r="2.4" />
        <circle cx="4.4" cy="14.6" r="2.4" />
        <rect x="8.2" y="12.2" width="9.8" height="4.8" rx="2.4" />
      </>
    )}
    {shape === 'hex' && (
      <>
        <polygon points="6,1.6 9.8,3.8 9.8,8.2 6,10.4 2.2,8.2 2.2,3.8" />
        <polygon points="14,9.6 17.8,11.8 17.8,16.2 14,18.4 10.2,16.2 10.2,11.8" />
        <circle cx="14.5" cy="5.5" r="2.2" />
      </>
    )}
    {shape === 'slash' && (
      <g stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" fill="none">
        <line x1="3" y1="3" x2="10" y2="10" />
        <line x1="17" y1="3" x2="10" y2="10" />
        <line x1="3" y1="17" x2="9" y2="11" />
        <line x1="11" y1="11" x2="17" y2="17" />
      </g>
    )}
    {shape === 'sparkle' && (
      <>
        <circle cx="5.5" cy="5.5" r="2.8" />
        <circle cx="14.5" cy="14.5" r="2.8" />
        <path d="M10 6.8Q10 10 13.2 10Q10 10 10 13.2Q10 10 6.8 10Q10 10 10 6.8Z" />
      </>
    )}
  </svg>
);

const EyeOuterGlyph: React.FC<{ shape: QrEyeOuterShape }> = ({ shape }) => (
  <svg viewBox="0 0 20 20" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true">
    {shape === 'square' && <rect x="3" y="3" width="14" height="14" />}
    {shape === 'rounded' && <rect x="3" y="3" width="14" height="14" rx="3.5" />}
    {shape === 'circle' && <circle cx="10" cy="10" r="7" />}
    {shape === 'leaf' && <path d="M3 3h8a6 6 0 0 1 6 6v2a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6V3z" />}
  </svg>
);

const EyeInnerGlyph: React.FC<{ shape: QrEyeInnerShape }> = ({ shape }) => (
  <svg viewBox="0 0 20 20" className="w-4 h-4 shrink-0" fill="currentColor" aria-hidden="true">
    {shape === 'square' && <rect x="4.5" y="4.5" width="11" height="11" />}
    {shape === 'circle' && <circle cx="10" cy="10" r="5.5" />}
    {shape === 'leaf' && <path d="M4.5 4.5h6.5a4.5 4.5 0 0 1 4.5 4.5v2a4.5 4.5 0 0 1-4.5 4.5H9a4.5 4.5 0 0 1-4.5-4.5V4.5z" />}
    {shape === 'chamfer' && <path d="M8 4.5h7.5V12L12 15.5H4.5V8z" />}
  </svg>
);

const FrameGlyph: React.FC<{ frame: QrFrameStyle }> = ({ frame }) => (
  <svg viewBox="0 0 20 20" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
    {frame === 'none' && <rect x="3.5" y="3.5" width="13" height="13" rx="1.5" strokeDasharray="2.5 2.5" opacity="0.55" />}
    {frame === 'stamp' && (
      <>
        <rect x="2.5" y="2.5" width="15" height="15" strokeWidth="2" />
        <rect x="5" y="5" width="10" height="10" strokeWidth="1" opacity="0.5" />
      </>
    )}
    {frame === 'corner-fret' && (
      <path d="M3 8V3h5 M12 3h5v5 M17 12v5h-5 M8 17H3v-5" strokeLinecap="square" strokeWidth="2" />
    )}
    {frame === 'dashed-rings' && (
      <>
        <rect x="3" y="3" width="14" height="14" strokeDasharray="2.5 2" />
        <circle cx="3" cy="3" r="1.5" fill="currentColor" stroke="none" />
        <circle cx="17" cy="3" r="1.5" fill="currentColor" stroke="none" />
        <circle cx="3" cy="17" r="1.5" fill="currentColor" stroke="none" />
        <circle cx="17" cy="17" r="1.5" fill="currentColor" stroke="none" />
      </>
    )}
  </svg>
);

const FillSwatch: React.FC<{ mode: QrFillMode; primaryColor: string }> = ({ mode, primaryColor }) => {
  if (mode === 'solid') {
    return <span className="w-3.5 h-3.5 rounded-full shrink-0 border border-black/10" style={{ backgroundColor: primaryColor }} />;
  }
  if (mode === 'linear') {
    return <span className="w-3.5 h-3.5 rounded-full shrink-0 border border-black/10" style={{ background: `linear-gradient(180deg, ${primaryColor}, #06b6d4)` }} />;
  }
  if (mode === 'radial') {
    return <span className="w-3.5 h-3.5 rounded-full shrink-0 border border-black/10" style={{ background: `radial-gradient(circle, #38bdf8, ${primaryColor})` }} />;
  }
  if (mode === 'faceted') {
    return <span className="w-3.5 h-3.5 rounded-full shrink-0 border border-black/10" style={{ background: `conic-gradient(${primaryColor}, #06b6d4, #10b981, ${primaryColor})` }} />;
  }
  return <span className="w-3.5 h-3.5 rounded-full shrink-0 border border-black/10" style={{ background: 'linear-gradient(135deg, #10b981 0 33%, #0ea5e9 33% 66%, #ec4899 66% 100%)' }} />;
};

const CenterIconGlyph: React.FC<{ icon: QrCenterIconType }> = ({ icon }) => {
  if (icon === 'none') {
    return (
      <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0 opacity-60" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <circle cx="12" cy="12" r="8" />
        <line x1="6.5" y1="6.5" x2="17.5" y2="17.5" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" fill="currentColor" aria-hidden="true">
      {icon === 'fingerprint' && (
        <g fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round">
          <path d="M12 10a2 2 0 0 0-2 2c0 1-.1 2.5-.26 4" />
          <path d="M14 13.1c0 2.4 0 6.4-1 8.9" />
          <path d="M4 12a8 8 0 0 1 16 0" />
          <path d="M7 18.5C7.6 17 8 14.5 8 12a4 4 0 0 1 8 0" />
        </g>
      )}
      {icon === 'home' && <path d="M4 11.5 12 4.5l8 7V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z" />}
      {icon === 'wallet' && <path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H19a1 1 0 0 1 1 1v3h-4.5a3 3 0 0 0 0 6H20v3a1 1 0 0 1-1 1H6.5A2.5 2.5 0 0 1 4 16.5z" />}
      {icon === 'signal' && (
        <g fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
          <path d="M5 18.5a10 10 0 0 1 0-13" />
          <path d="M8.5 15.5a5 5 0 0 1 0-7" />
          <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
          <path d="M15.5 8.5a5 5 0 0 1 0 7" />
          <path d="M19 5.5a10 10 0 0 1 0 13" />
        </g>
      )}
      {icon === 'bag' && (
        <>
          <path d="M6 8h12l1 12H5L6 8z" />
          <path d="M9 8V6a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" strokeWidth="2.2" />
        </>
      )}
      {icon === 'globe' && (
        <g fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3a13.5 13.5 0 0 1 0 18M12 3a13.5 13.5 0 0 0 0 18" />
        </g>
      )}
      {icon === 'sparkles' && <path d="M12 3l1.9 5.6L19.5 10.5l-5.6 1.9L12 18l-1.9-5.6L4.5 10.5l5.6-1.9L12 3z" />}
    </svg>
  );
};

interface QrCustomizePanelProps {
  qrStyle: QrStyleConfig;
  setQrStyle: React.Dispatch<React.SetStateAction<QrStyleConfig>>;
  fgColor: string;
  errorLevel: 'L' | 'M' | 'Q' | 'H';
  setErrorLevel: (level: 'L' | 'M' | 'Q' | 'H') => void;
  logoFileInputRef: React.RefObject<HTMLInputElement | null>;
  onUploadCustomLogo: (file: File) => void;
  showToast: (msg: string, type?: 'success' | 'error' | 'warning' | 'info') => void;
}

export const QrCustomizePanel: React.FC<QrCustomizePanelProps> = ({
  qrStyle,
  setQrStyle,
  fgColor,
  errorLevel,
  setErrorLevel,
  logoFileInputRef,
  onUploadCustomLogo,
  showToast,
}) => {
  const { t, tr, locale } = useApp();
  const [panelTab, setPanelTab] = useState<PanelTab>('shape');
  const [galleryTarget, setGalleryTarget] = useState<'fg' | 'bg' | null>(null);
  const [textDraft, setTextDraft] = useState(qrStyle.textConfig?.content || '');
  const fgFileInputRef = useRef<HTMLInputElement>(null);
  const bgFileInputRef = useRef<HTMLInputElement>(null);

  const bodyShapeOptions = BODY_SHAPE_IDS.map((id) => ({ id, label: getQrBodyShapeLabel(locale, id) }));
  const eyeOuterOptions = EYE_OUTER_IDS.map((id) => ({ id, label: getQrEyeOuterLabel(locale, id) }));
  const eyeInnerOptions = EYE_INNER_IDS.map((id) => ({ id, label: getQrEyeInnerLabel(locale, id) }));
  const frameOptions = FRAME_IDS.map((id) => ({ id, label: getQrFrameLabel(locale, id) }));
  const fillOptions = FILL_IDS.map((id) => ({ id, label: getQrFillLabel(locale, id) }));
  const centerIconOptions = CENTER_ICON_IDS.map((id) => ({ id, label: getQrCenterIconLabel(locale, id) }));
  const logoShapeOptions = LOGO_SHAPE_IDS.map((id) => ({ id, label: getQrLogoShapeLabel(locale, id) }));

  const rotationPresets: Array<ComboOption<number>> = [
    { value: 0, label: '0', hint: tr('Upright', '正向', '標準') },
    { value: 45, label: '45', hint: tr('Diamond', '菱形', 'ダイヤ') },
    { value: 90, label: '90' },
    { value: 180, label: '180' },
    { value: 270, label: '270' },
    { value: -15, label: '-15', hint: tr('Tilt', '微倾', '傾き') },
    { value: 15, label: '15', hint: tr('Tilt', '微倾', '傾き') },
  ];

  const outerMarginPresets: Array<ComboOption<number>> = [
    { value: 0, label: '0', hint: tr('Tight', '紧凑', '詰める') },
    { value: 8, label: '8' },
    { value: 12, label: '12', hint: tr('Best', '推荐', '推奨') },
    { value: 16, label: '16' },
    { value: 24, label: '24', hint: tr('Airy', '留白', '広め') },
    { value: 32, label: '32' },
    { value: 48, label: '48', hint: tr('Poster', '海报', 'ポスター') },
  ];

  const textEffectOptions: Array<SelectOption<QrTextEffect>> = TEXT_EFFECT_IDS.map((value) => ({
    value,
    label: getQrTextEffectLabel(locale, value),
  }));

  const textFontOptions: Array<SelectOption<QrTextFontKey>> = (
    Object.keys(QR_FONT_MAP) as QrTextFontKey[]
  ).map((key) => ({
    value: key,
    label: getQrFontLabel(locale, key, QR_FONT_MAP[key].label),
  }));

  const textSizePresets: Array<ComboOption<number>> = [
    { value: 14, label: '14' },
    { value: 18, label: '18' },
    { value: 22, label: '22', hint: tr('Best', '推荐', '推奨') },
    { value: 24, label: '24' },
    { value: 28, label: '28' },
    { value: 32, label: '32', hint: tr('Bold', '醒目', '大きめ') },
    { value: 40, label: '40' },
    { value: 48, label: '48' },
  ];

  const logoOpts = { ...DEFAULT_LOGO_OPTIONS, ...(qrStyle.logoOptions || {}) };
  const textCfg = { ...DEFAULT_TEXT_CONFIG, ...(qrStyle.textConfig || {}) };

  const updateLogoOpts = (patch: Partial<typeof logoOpts>) => {
    setQrStyle((prev) => ({
      ...prev,
      id: 'custom',
      logoOptions: { ...DEFAULT_LOGO_OPTIONS, ...(prev.logoOptions || {}), ...patch },
    }));
  };

  const updateTextCfg = (patch: Partial<typeof textCfg>) => {
    setQrStyle((prev) => ({
      ...prev,
      id: 'custom',
      textConfig: { ...DEFAULT_TEXT_CONFIG, ...(prev.textConfig || {}), ...patch },
    }));
    if (patch.position === 'center' && (patch.content ?? textCfg.content).trim() && errorLevel !== 'H') {
      setErrorLevel('H');
    }
  };

  const handleUploadLayerImage = async (file: File, target: 'fg' | 'bg') => {
    if (!file.type.startsWith('image/')) {
      showToast(
        tr(
          'Please upload a valid image (PNG / JPG / WebP / SVG).',
          '请上传有效的图片文件（PNG / JPG / WebP / SVG）',
          '有効な画像ファイル (PNG / JPG / WebP / SVG) を選択してください。'
        ),
        'error'
      );
      return;
    }
    try {
      const dataUrl = await fileToDataUrl(file);
      if (target === 'fg') {
        setQrStyle((prev) => ({ ...prev, id: 'custom', foregroundImageUrl: dataUrl }));
        showToast(tr('Foreground texture applied.', '已应用前景图片纹理', '前景テクスチャを適用しました。'), 'success');
      } else {
        setQrStyle((prev) => ({
          ...prev,
          id: 'custom',
          backgroundImageUrl: dataUrl,
          transparentBg: false,
          backgroundOpacity: prev.backgroundOpacity ?? 0.85,
        }));
        showToast(
          tr(
            'Background applied. Adjust opacity to keep scanning reliable.',
            '已应用背景图片，可按需调节透明度以保持清晰可扫',
            '背景画像を適用しました。読み取り精度に応じて透明度を調整してください。'
          ),
          'success'
        );
      }
    } catch {
      showToast(tr('Failed to read image file.', '读取图片文件失败', '画像ファイルの読み込みに失敗しました。'), 'error');
    }
  };

  const handlePickGalleryAsset = (asset: QrGalleryAsset) => {
    const assetName = getQrGalleryAssetName(locale, asset.id, asset.name);
    if (galleryTarget === 'fg') {
      setQrStyle((prev) => ({ ...prev, id: 'custom', foregroundImageUrl: asset.dataUrl }));
      showToast(
        tr(`Foreground applied: ${assetName}`, `已应用前景图：${assetName}`, `前景を適用しました：${assetName}`),
        'success'
      );
    } else if (galleryTarget === 'bg') {
      setQrStyle((prev) => ({
        ...prev,
        id: 'custom',
        backgroundImageUrl: asset.dataUrl,
        transparentBg: false,
        backgroundOpacity: prev.backgroundOpacity ?? 0.9,
      }));
      showToast(
        tr(`Background applied: ${assetName}`, `已应用背景图：${assetName}`, `背景を適用しました：${assetName}`),
        'success'
      );
    }
    setGalleryTarget(null);
  };

  const handleApplySceneTemplate = (tpl: QrSceneTemplate) => {
    const copy = getQrSceneTemplateCopy(locale, tpl.id, {
      name: tpl.name,
      description: tpl.description,
      text: tpl.text.content ?? '',
    });
    const nextText = {
      ...DEFAULT_TEXT_CONFIG,
      ...(qrStyle.textConfig || {}),
      ...tpl.text,
      content: copy.text,
    };
    setTextDraft(nextText.content);
    setQrStyle((prev) => ({
      ...prev,
      id: 'custom',
      sceneStyle: tpl.sceneStyle,
      sceneAccentColor: tpl.sceneAccentColor,
      textConfig: nextText,
    }));
  };

  const handleCommitText = () => {
    updateTextCfg({ content: textDraft.trim() });
  };

  const activeGalleryList =
    galleryTarget === 'fg' ? QR_FOREGROUND_GALLERY : QR_BACKGROUND_GALLERY;

  return (
    <div className="space-y-3 text-xs">
      {/* Hidden File Inputs */}
      <input
        ref={fgFileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleUploadLayerImage(file, 'fg');
          e.target.value = '';
        }}
      />
      <input
        ref={bgFileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleUploadLayerImage(file, 'bg');
          e.target.value = '';
        }}
      />
      <input
        ref={logoFileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onUploadCustomLogo(file);
          e.target.value = '';
        }}
      />

      {/* Focused Sub-tabs */}
      <Tabs<PanelTab>
        value={panelTab}
        onChange={setPanelTab}
        size="xs"
        items={[
          { id: 'shape', label: t('qr.panel.tab.shape'), icon: <Palette className="w-3.5 h-3.5" /> },
          { id: 'backdrop', label: t('qr.panel.tab.backdrop'), icon: <Layers className="w-3.5 h-3.5" /> },
          { id: 'logo', label: t('qr.panel.tab.logo'), icon: <Sparkles className="w-3.5 h-3.5" /> },
          { id: 'scene', label: t('qr.panel.tab.scene'), icon: <LayoutTemplate className="w-3.5 h-3.5" /> },
        ]}
      />

      {/* TAB 1: Shape & Fill */}
      {panelTab === 'shape' && (
        <div className="space-y-3">
          <div className="rounded-xl bg-slate-50/75 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-700/60 p-3 space-y-3">
            <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">{t('qr.panel.structure')}</div>
            <div className="space-y-1.5">
              <span className="text-[11px] text-slate-500 dark:text-slate-400">{t('qr.panel.bodyShape')}</span>
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
                {bodyShapeOptions.map((opt) => {
                  const active = qrStyle.bodyShape === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setQrStyle((p) => ({ ...p, id: 'custom', bodyShape: opt.id }))}
                      className={`flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-lg border text-[11px] transition-colors cursor-pointer ${
                        active
                          ? 'bg-white dark:bg-slate-900 border-[var(--primary)] font-semibold shadow-xs'
                          : 'bg-white/70 dark:bg-slate-900/50 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300'
                      }`}
                      style={active ? { color: 'var(--primary)' } : undefined}
                    >
                      <BodyShapeGlyph shape={opt.id} />
                      <span className="text-slate-700 dark:text-slate-200 text-[10px]">{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="space-y-1.5">
                <span className="text-[11px] text-slate-500 dark:text-slate-400">{t('qr.panel.eyeOuter')}</span>
                <div className="grid grid-cols-4 gap-1.5">
                  {eyeOuterOptions.map((opt) => {
                    const active = qrStyle.eyeOuterShape === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setQrStyle((p) => ({ ...p, id: 'custom', eyeOuterShape: opt.id }))}
                        className={`flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg border text-[11px] transition-colors cursor-pointer ${
                          active
                            ? 'bg-white dark:bg-slate-900 border-[var(--primary)] font-semibold shadow-xs'
                            : 'bg-white/70 dark:bg-slate-900/50 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300'
                        }`}
                        style={active ? { color: 'var(--primary)' } : undefined}
                      >
                        <EyeOuterGlyph shape={opt.id} />
                        <span className="text-slate-700 dark:text-slate-200">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-[11px] text-slate-500 dark:text-slate-400">{t('qr.panel.eyeInner')}</span>
                <div className="grid grid-cols-4 gap-1.5">
                  {eyeInnerOptions.map((opt) => {
                    const active = qrStyle.eyeInnerShape === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setQrStyle((p) => ({ ...p, id: 'custom', eyeInnerShape: opt.id }))}
                        className={`flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg border text-[11px] transition-colors cursor-pointer ${
                          active
                            ? 'bg-white dark:bg-slate-900 border-[var(--primary)] font-semibold shadow-xs'
                            : 'bg-white/70 dark:bg-slate-900/50 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300'
                        }`}
                        style={active ? { color: 'var(--primary)' } : undefined}
                      >
                        <EyeInnerGlyph shape={opt.id} />
                        <span className="text-slate-700 dark:text-slate-200">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-xl bg-slate-50/75 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-700/60 p-3 space-y-2">
              <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">{t('qr.panel.fillMode')}</div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {fillOptions.map((opt) => {
                  const active = qrStyle.fillMode === opt.id && !qrStyle.foregroundImageUrl;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        setQrStyle((p) => ({
                          ...p,
                          id: 'custom',
                          foregroundImageUrl: undefined,
                          fillMode: opt.id,
                          colors:
                            opt.id === 'solid'
                              ? [p.colors[0] || fgColor]
                              : p.colors.length >= 2
                              ? p.colors
                              : [p.colors[0] || fgColor, '#06b6d4', '#10b981', '#ec4899'],
                        }))
                      }
                      className={`flex items-center gap-1.5 py-1.5 px-2 rounded-lg border text-[11px] transition-colors cursor-pointer ${
                        active
                          ? 'bg-white dark:bg-slate-900 border-[var(--primary)] font-semibold text-slate-900 dark:text-white shadow-xs'
                          : 'bg-white/70 dark:bg-slate-900/50 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300'
                      }`}
                    >
                      <FillSwatch mode={opt.id} primaryColor={qrStyle.colors[0] || fgColor} />
                      <span className="truncate">{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl bg-slate-50/75 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-700/60 p-3 space-y-2">
              <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">{t('qr.panel.frameStyle')}</div>
              <div className="grid grid-cols-2 gap-1.5">
                {frameOptions.map((opt) => {
                  const active = qrStyle.frameStyle === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setQrStyle((p) => ({ ...p, id: 'custom', frameStyle: opt.id }))}
                      className={`flex items-center gap-1.5 py-1.5 px-2.5 rounded-lg border text-[11px] transition-colors cursor-pointer ${
                        active
                          ? 'bg-white dark:bg-slate-900 border-[var(--primary)] font-semibold shadow-xs'
                          : 'bg-white/70 dark:bg-slate-900/50 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300'
                      }`}
                      style={active ? { color: 'var(--primary)' } : undefined}
                    >
                      <FrameGlyph frame={opt.id} />
                      <span className="text-slate-700 dark:text-slate-200 truncate">{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Foreground, Background, Rotation, Outer Margin */}
      {panelTab === 'backdrop' && (
        <div className="space-y-3">
          <div className="rounded-xl bg-slate-50/75 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-700/60 p-3 space-y-3">
            {/* Foreground image */}
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-200 w-20 shrink-0">
                {t('qr.panel.fgImage')}
              </span>
              <div className="flex-1 flex items-center gap-2 flex-wrap">
                <Button
                  variant="secondary"
                  size="xs"
                  onClick={() => fgFileInputRef.current?.click()}
                  leftIcon={<Upload className="w-3 h-3" />}
                >
                  {t('qr.panel.upload')}
                </Button>
                <Button
                  variant="secondary"
                  size="xs"
                  onClick={() => setGalleryTarget('fg')}
                  leftIcon={<Palette className="w-3 h-3" />}
                >
                  {t('qr.panel.gallery')}
                </Button>
                {qrStyle.foregroundImageUrl && (
                  <div className="flex items-center gap-1.5 ml-auto">
                    <img
                      src={qrStyle.foregroundImageUrl}
                      alt={t('qr.panel.fgImage')}
                      className="w-7 h-7 rounded-md object-cover border border-slate-200 dark:border-slate-700"
                    />
                    <button
                      type="button"
                      onClick={() => setQrStyle((p) => ({ ...p, foregroundImageUrl: undefined }))}
                      className="p-1 rounded-md text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                      aria-label={t('qr.panel.removeFg')}
                      title={t('qr.panel.removeFg')}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="border-t border-slate-200/60 dark:border-slate-700/50" />

            {/* Background image */}
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-200 w-20 shrink-0">
                {t('qr.panel.bgImage')}
              </span>
              <div className="flex-1 flex items-center gap-2 flex-wrap">
                <Button
                  variant="secondary"
                  size="xs"
                  onClick={() => bgFileInputRef.current?.click()}
                  leftIcon={<Upload className="w-3 h-3" />}
                >
                  {t('qr.panel.upload')}
                </Button>
                <Button
                  variant="secondary"
                  size="xs"
                  onClick={() => setGalleryTarget('bg')}
                  leftIcon={<Palette className="w-3 h-3" />}
                >
                  {t('qr.panel.gallery')}
                </Button>
                {qrStyle.backgroundImageUrl && (
                  <div className="flex items-center gap-1.5 ml-auto">
                    <img
                      src={qrStyle.backgroundImageUrl}
                      alt={t('qr.panel.bgImage')}
                      className="w-7 h-7 rounded-md object-cover border border-slate-200 dark:border-slate-700"
                    />
                    <button
                      type="button"
                      onClick={() => setQrStyle((p) => ({ ...p, backgroundImageUrl: undefined }))}
                      className="p-1 rounded-md text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                      aria-label={t('qr.panel.removeBg')}
                      title={t('qr.panel.removeBg')}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Opacity & Transparent Bg */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-500 dark:text-slate-400">{t('qr.panel.bgOpacity')}</span>
                  <span className="font-mono text-slate-700 dark:text-slate-200">
                    {Math.round((qrStyle.backgroundOpacity ?? 0.85) * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={15}
                  max={100}
                  step={5}
                  disabled={!qrStyle.backgroundImageUrl}
                  value={Math.round((qrStyle.backgroundOpacity ?? 0.85) * 100)}
                  onChange={(e) =>
                    setQrStyle((p) => ({
                      ...p,
                      id: 'custom',
                      backgroundOpacity: Number(e.target.value) / 100,
                    }))
                  }
                  className="w-full h-1.5 accent-[var(--primary)] disabled:opacity-40 cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between bg-white/70 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-700/70 rounded-lg px-2.5 py-2">
                <span className="text-[11px] font-medium text-slate-700 dark:text-slate-200">
                  {t('qr.panel.transparentBg')}
                </span>
                <ToggleSwitch
                  checked={Boolean(qrStyle.transparentBg)}
                  onChange={(checked) =>
                    setQrStyle((p) => ({ ...p, id: 'custom', transparentBg: checked }))
                  }
                />
              </div>
            </div>
          </div>

          {/* Rotation & Outer Margin */}
          <div className="rounded-xl bg-slate-50/75 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-700/60 p-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Combobox<number>
              label={t('qr.panel.rotation')}
              value={qrStyle.rotationDeg ?? 0}
              onChange={(deg) => setQrStyle((p) => ({ ...p, id: 'custom', rotationDeg: deg }))}
              options={rotationPresets}
              size="sm"
              suffix="°"
              inputMode="numeric"
              placeholder="-180–180"
              helperText={t('qr.panel.rotationHelper')}
              displayValue={(v) => String(v)}
              parseCustomValue={(raw) => {
                const cleaned = raw.replace(/[^\d-]/g, '');
                if (!cleaned || cleaned === '-') return null;
                const n = Number(cleaned);
                if (!Number.isFinite(n)) return null;
                return Math.min(180, Math.max(-180, Math.round(n)));
              }}
            />

            <Combobox<number>
              label={t('qr.panel.outerMargin')}
              value={qrStyle.outerMarginPx ?? 0}
              onChange={(px) => setQrStyle((p) => ({ ...p, id: 'custom', outerMarginPx: px }))}
              options={outerMarginPresets}
              size="sm"
              suffix="px"
              inputMode="numeric"
              placeholder="0–80"
              helperText={t('qr.panel.outerMarginHelper')}
              displayValue={(v) => String(v)}
              parseCustomValue={(raw) => {
                const cleaned = raw.replace(/[^\d]/g, '');
                if (!cleaned) return null;
                const n = Number(cleaned);
                if (!Number.isFinite(n)) return null;
                return Math.min(80, Math.max(0, Math.round(n)));
              }}
            />
          </div>
        </div>
      )}

      {/* TAB 3: Logo & Center Icon */}
      {panelTab === 'logo' && (
        <div className="space-y-3">
          <div className="rounded-xl bg-slate-50/75 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-700/60 p-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                {t('qr.panel.centerMark')}
              </span>
              <span className="text-[10px] text-slate-400 dark:text-slate-500">
                {t('qr.panel.eccAutoHint')}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="flex-1 grid grid-cols-4 gap-1.5">
                {centerIconOptions.map((opt) => {
                  const active = qrStyle.centerIcon === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setQrStyle((p) => ({
                          ...p,
                          id: 'custom',
                          centerIcon: opt.id,
                          centerIconBg: p.centerIconBg || p.colors[0] || '#06b6d4',
                        }));
                        if (opt.id !== 'none' && errorLevel !== 'H') setErrorLevel('H');
                      }}
                      className={`flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-lg border text-[10px] transition-colors cursor-pointer ${
                        active
                          ? 'bg-white dark:bg-slate-900 border-[var(--primary)] font-semibold shadow-xs'
                          : 'bg-white/70 dark:bg-slate-900/50 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300'
                      }`}
                      style={active ? { color: 'var(--primary)' } : undefined}
                    >
                      <CenterIconGlyph icon={opt.id} />
                      <span className="text-slate-700 dark:text-slate-200">{opt.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="sm:w-36 shrink-0">
                {qrStyle.centerIcon === 'custom' && qrStyle.customLogoUrl ? (
                  <div className="h-full min-h-[96px] rounded-lg border-2 border-[var(--primary)] bg-white dark:bg-slate-900 p-2 flex flex-col items-center justify-center gap-1.5">
                    <img
                      src={qrStyle.customLogoUrl}
                      alt="Custom Logo"
                      className={`w-10 h-10 object-cover border border-slate-200 dark:border-slate-700 ${
                        logoOpts.shape === 'circle'
                          ? 'rounded-full'
                          : logoOpts.shape === 'rounded'
                          ? 'rounded-lg'
                          : 'rounded-none'
                      }`}
                    />
                    <div className="flex items-center gap-2 text-[10px]">
                      <button
                        type="button"
                        onClick={() => logoFileInputRef.current?.click()}
                        className="font-medium hover:underline cursor-pointer"
                        style={{ color: 'var(--primary)' }}
                      >
                        {t('qr.panel.replace')}
                      </button>
                      <span className="text-slate-300 dark:text-slate-700">|</span>
                      <button
                        type="button"
                        onClick={() =>
                          setQrStyle((p) => ({ ...p, centerIcon: 'none', customLogoUrl: undefined }))
                        }
                        className="text-slate-500 hover:text-rose-500 cursor-pointer"
                      >
                        {t('qr.panel.remove')}
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => logoFileInputRef.current?.click()}
                    className="w-full h-full min-h-[96px] rounded-lg border border-dashed border-slate-300 dark:border-slate-600 bg-white/70 dark:bg-slate-900/50 hover:border-[var(--primary)] hover:bg-white dark:hover:bg-slate-900 p-2 flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer group"
                  >
                    <ImagePlus className="w-4 h-4 text-slate-400 group-hover:text-[var(--primary)] transition-colors" />
                    <span className="text-[11px] font-medium text-slate-700 dark:text-slate-200">
                      {t('qr.panel.uploadLogo')}
                    </span>
                    <span className="text-[9px] text-slate-400">PNG / JPG / SVG</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* LOGO Effects matching reference image */}
          <div className="rounded-xl bg-slate-50/75 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-700/60 p-3 space-y-3">
            <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">
              {t('qr.panel.logoEffects')}
            </div>

            <div className="grid grid-cols-4 gap-1.5">
              {logoShapeOptions.map((opt) => {
                const active = logoOpts.shape === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => updateLogoOpts({ shape: opt.id })}
                    className={`py-1.5 px-2 rounded-lg border text-[11px] transition-colors cursor-pointer ${
                      active
                        ? 'bg-white dark:bg-slate-900 border-[var(--primary)] font-semibold shadow-xs'
                        : 'bg-white/70 dark:bg-slate-900/50 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300'
                    }`}
                    style={active ? { color: 'var(--primary)' } : undefined}
                  >
                    <span className="text-slate-700 dark:text-slate-200">{opt.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="flex items-center justify-between bg-white/70 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-700/70 rounded-lg px-2.5 py-2">
                <span className="text-[11px] font-medium text-slate-700 dark:text-slate-200">{t('qr.panel.whiteBg')}</span>
                <ToggleSwitch
                  checked={logoOpts.whiteBg}
                  onChange={(checked) => updateLogoOpts({ whiteBg: checked })}
                />
              </div>

              <div className="flex items-center justify-between gap-2 bg-white/70 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-700/70 rounded-lg px-2.5 py-2">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-medium text-slate-700 dark:text-slate-200">{t('qr.panel.stroke')}</span>
                  {logoOpts.stroke && (
                    <input
                      type="color"
                      value={logoOpts.strokeColor || fgColor || '#0f172a'}
                      onChange={(e) => updateLogoOpts({ strokeColor: e.target.value })}
                      className="w-5 h-5 rounded cursor-pointer border-0"
                      title={t('qr.panel.strokeColor')}
                    />
                  )}
                </div>
                <ToggleSwitch
                  checked={logoOpts.stroke}
                  onChange={(checked) => updateLogoOpts({ stroke: checked })}
                />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-500 dark:text-slate-400">{t('qr.panel.logoSize')}</span>
                <span className="font-mono text-slate-700 dark:text-slate-200">
                  {Math.round(logoOpts.sizeRatio * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={16}
                max={30}
                step={1}
                value={Math.round(logoOpts.sizeRatio * 100)}
                onChange={(e) => updateLogoOpts({ sizeRatio: Number(e.target.value) / 100 })}
                className="w-full h-1.5 accent-[var(--primary)] cursor-pointer"
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Scene Templates & Text Overlay */}
      {panelTab === 'scene' && (
        <div className="space-y-3">
          {/* Scene Cards */}
          <div className="rounded-xl bg-slate-50/75 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-700/60 p-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                {t('qr.panel.sceneTemplates')}
              </span>
              <div className="flex items-center gap-1">
                {SCENE_ACCENT_SWATCHES.map((col) => (
                  <button
                    key={col}
                    type="button"
                    onClick={() => setQrStyle((p) => ({ ...p, id: 'custom', sceneAccentColor: col }))}
                    className={`w-4 h-4 rounded-full border cursor-pointer transition-transform ${
                      (qrStyle.sceneAccentColor || '#0f172a') === col
                        ? 'scale-115 border-slate-900 dark:border-white ring-1 ring-[var(--primary)]'
                        : 'border-white/70 dark:border-slate-700 hover:scale-110'
                    }`}
                    style={{ backgroundColor: col }}
                    title={t('qr.panel.sceneColor', { color: col })}
                    aria-label={t('qr.panel.sceneColor', { color: col })}
                  />
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {QR_SCENE_TEMPLATES.map((tpl) => {
                const active = (qrStyle.sceneStyle || 'none') === tpl.sceneStyle;
                const tplCopy = getQrSceneTemplateCopy(locale, tpl.id, {
                  name: tpl.name,
                  description: tpl.description,
                  text: tpl.text.content ?? '',
                });
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => handleApplySceneTemplate(tpl)}
                    className={`flex flex-col items-start gap-0.5 p-2 rounded-lg border text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-white dark:bg-slate-900 border-[var(--primary)] shadow-xs'
                        : 'bg-white/70 dark:bg-slate-900/50 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: tpl.sceneAccentColor }}
                      />
                      <span className="text-[11px] font-semibold text-slate-800 dark:text-slate-100">
                        {tplCopy.name}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400">{tplCopy.description}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Text Customization matching reference image */}
          <div className="rounded-xl bg-slate-50/75 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-700/60 p-3 space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                <Type className="w-3.5 h-3.5" style={{ color: 'var(--primary)' }} />
                <span>{t('qr.panel.addText')}</span>
              </div>
              <div className="flex items-center gap-1">
                {(['bottom', 'center'] as QrTextPosition[]).map((pos) => {
                  const active = textCfg.position === pos;
                  return (
                    <button
                      key={pos}
                      type="button"
                      onClick={() => updateTextCfg({ position: pos })}
                      className={`px-2 py-0.5 rounded-md border text-[10px] cursor-pointer transition-colors ${
                        active
                          ? 'bg-white dark:bg-slate-900 border-[var(--primary)] font-semibold text-slate-900 dark:text-white'
                          : 'bg-white/60 dark:bg-slate-900/40 border-slate-200 dark:border-slate-700 text-slate-500'
                      }`}
                    >
                      {pos === 'bottom' ? t('qr.panel.textBottom') : t('qr.panel.textCenter')}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={textDraft}
                maxLength={24}
                onChange={(e) => {
                  setTextDraft(e.target.value);
                  updateTextCfg({ content: e.target.value });
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleCommitText();
                }}
                placeholder={t('qr.panel.textPlaceholder')}
                className="flex-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs focus:outline-none focus:ring-1 focus:ring-[var(--primary)] focus:border-[var(--primary)]"
              />
              <Button variant="secondary" size="xs" onClick={handleCommitText}>
                {t('qr.panel.apply')}
              </Button>
              {textDraft && (
                <button
                  type="button"
                  onClick={() => {
                    setTextDraft('');
                    updateTextCfg({ content: '' });
                  }}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                  aria-label={t('qr.panel.clearText')}
                  title={t('qr.panel.clearText')}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <Select<QrTextEffect>
                label={t('qr.panel.textEffect')}
                value={textCfg.effect}
                onChange={(effect) => updateTextCfg({ effect })}
                options={textEffectOptions}
                size="sm"
              />

              <Select<QrTextFontKey>
                label={t('qr.panel.font')}
                value={textCfg.fontFamily}
                onChange={(fontFamily) => updateTextCfg({ fontFamily })}
                options={textFontOptions}
                size="sm"
              />

              <Combobox<number>
                label={t('qr.panel.fontSize')}
                value={textCfg.fontSize}
                onChange={(fontSize) => updateTextCfg({ fontSize })}
                options={textSizePresets}
                size="sm"
                suffix="px"
                inputMode="numeric"
                placeholder="12–64"
                displayValue={(v) => String(v)}
                parseCustomValue={(raw) => {
                  const cleaned = raw.replace(/[^\d]/g, '');
                  if (!cleaned) return null;
                  const n = Number(cleaned);
                  if (!Number.isFinite(n)) return null;
                  return Math.min(64, Math.max(12, Math.round(n)));
                }}
              />

              <div className="flex flex-col gap-1">
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  {t('qr.panel.fontColor')}
                </span>
                <div className="flex items-center gap-1.5 h-[34px] px-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                  <input
                    type="text"
                    value={textCfg.color}
                    onChange={(e) => updateTextCfg({ color: e.target.value })}
                    className="w-full bg-transparent font-mono text-[11px] focus:outline-none text-slate-800 dark:text-slate-100"
                  />
                  <input
                    type="color"
                    value={textCfg.color}
                    onChange={(e) => updateTextCfg({ color: e.target.value })}
                    className="w-5 h-5 rounded cursor-pointer border-0 shrink-0"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Offline Built-in Gallery Modal */}
      <Modal
        isOpen={galleryTarget !== null}
        onClose={() => setGalleryTarget(null)}
        maxWidthClassName="max-w-lg"
      >
        <div className="p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <ModalTitle className="text-sm font-semibold text-slate-900 dark:text-white">
                {galleryTarget === 'fg' ? t('qr.panel.fgGalleryTitle') : t('qr.panel.bgGalleryTitle')}
              </ModalTitle>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {galleryTarget === 'fg'
                  ? t('qr.panel.fgGalleryDesc')
                  : t('qr.panel.bgGalleryDesc')}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {activeGalleryList.map((asset) => {
              const assetName = getQrGalleryAssetName(locale, asset.id, asset.name);
              const isSelected =
                galleryTarget === 'fg'
                  ? qrStyle.foregroundImageUrl === asset.dataUrl
                  : qrStyle.backgroundImageUrl === asset.dataUrl;
              return (
                <button
                  key={asset.id}
                  type="button"
                  onClick={() => handlePickGalleryAsset(asset)}
                  className={`group flex flex-col gap-1.5 p-1.5 rounded-xl border-2 transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-[var(--primary)] bg-white dark:bg-slate-800'
                      : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                  }`}
                >
                  <div className="w-full aspect-square rounded-lg overflow-hidden border border-slate-100 dark:border-slate-700">
                    <img
                      src={asset.dataUrl}
                      alt={assetName}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-150"
                    />
                  </div>
                  <span className="text-[11px] font-medium text-slate-700 dark:text-slate-200 text-center">
                    {assetName}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex justify-end">
            <Button variant="secondary" size="sm" onClick={() => setGalleryTarget(null)}>
              {t('qr.panel.close')}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
