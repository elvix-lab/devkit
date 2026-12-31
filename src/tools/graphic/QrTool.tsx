import React, { useState, useEffect, useRef } from 'react';
import { ToolLayout } from '../../components/common/ToolLayout';
import { TOOLS_LIST } from '../registry';
import { useApp } from '../../context/AppContext';
import {
  Download,
  Copy,
  Check,
  QrCode as QrIcon,
  Wifi,
  Globe,
  AlignLeft,
  Contact,
  Mail,
  MessageSquare,
  Phone,
  MapPin,
  Layers,
  Sparkles,
  Trash2,
  ScanLine,
  Upload,
  ClipboardPaste,
  ExternalLink,
  ArrowRightLeft,
  Image as ImageIcon,
  AlertCircle,
  CheckCircle2,
  Link2,
  FileText,
  History,
  Palette,
  SlidersHorizontal,
  ChevronDown,
} from 'lucide-react';
import {
  Button,
  Badge,
  Combobox,
  Select,
  Tabs,
  HeadlessDisclosure,
  HeadlessDisclosureButton,
  HeadlessDisclosurePanel,
  type ComboOption,
  type SelectOption,
} from '../../components/ui';
import { copyTextToClipboard } from '../../utils/clipboard';
import {
  decodeQrFromImageSource,
  fileToDataUrl,
  QrDecodeResult,
} from '../../utils/qrDecoder';
import {
  QR_STYLE_PRESETS,
  QrStyleConfig,
  renderQrToSvgString,
  svgStringToDataUrl,
  svgStringToPngBlob,
  svgStringToPngDataUrl,
} from '../../utils/qrStyleRenderer';
import { QrCustomizePanel } from './QrCustomizePanel';
import {
  getQrColorThemeName,
  getQrDecodeSampleLabel,
  getQrPresetName,
} from '../../i18n/qr';
import { getHtmlLang } from '../../i18n';

const toolMeta = TOOLS_LIST.find((t) => t.id === 'qrcode-tool' || t.id === 'qrcode-generator')!;

const DECODE_SAMPLE_ITEMS: Array<{
  id: string;
  payload: string;
  presetId: string;
}> = [
  {
    id: 'sample-url',
    payload: 'https://github.com',
    presetId: 'classic',
  },
  {
    id: 'sample-emerald',
    payload: 'https://react.dev',
    presetId: 'emerald-dot',
  },
  {
    id: 'sample-wifi',
    payload: 'WIFI:T:WPA;S:DevKit_5G;P:devkit2026;H:false;;',
    presetId: 'cyan-fingerprint',
  },
  {
    id: 'sample-json',
    payload: '{"app":"DevKit","version":"1.2.0","offline":true}',
    presetId: 'stamp-classic',
  },
];

const PresetThumbnail: React.FC<{
  preset: QrStyleConfig;
  label: string;
  active: boolean;
  onSelect: () => void;
}> = React.memo(({ preset, label, active, onSelect }) => {
  const thumbUrl = React.useMemo(() => {
    try {
      const svg = renderQrToSvgString('https://devkit.app', {
        size: 112,
        margin: 1,
        errorCorrectionLevel: preset.centerIcon !== 'none' ? 'H' : 'M',
        style: preset,
      });
      return svgStringToDataUrl(svg);
    } catch {
      return '';
    }
  }, [preset]);

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`group flex flex-col items-center gap-1.5 p-1.5 rounded-xl border-2 transition-[transform,background-color,border-color,box-shadow] cursor-pointer ${
        active
          ? 'bg-white dark:bg-slate-800 shadow-sm border-[var(--primary)]'
          : 'bg-slate-50/80 dark:bg-slate-900/70 border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-600'
      }`}
      title={label}
    >
      <div
        className="w-full aspect-square rounded-lg overflow-hidden bg-white flex items-center justify-center p-1 border border-slate-100 dark:border-slate-700/60"
      >
        {thumbUrl && (
          <img
            src={thumbUrl}
            alt={label}
            className="w-full h-full object-contain transition-transform duration-150 group-hover:scale-105"
            loading="lazy"
          />
        )}
      </div>
      <span
        className={`text-[10px] font-medium truncate w-full text-center ${
          active ? 'font-semibold text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-400'
        }`}
      >
        {label}
      </span>
    </button>
  );
});

type QrType = 'url' | 'text' | 'wifi' | 'vcard' | 'email' | 'sms' | 'tel' | 'geo';

interface BatchItem {
  id: string;
  text: string;
  dataUrl?: string;
}

interface DecodeHistoryItem {
  id: string;
  time: string;
  result: QrDecodeResult;
}

export const QrTool: React.FC = () => {
  const { showToast, crystalGlass, t, tr, locale } = useApp();
  const decodeFileInputRef = useRef<HTMLInputElement>(null);
  const logoFileInputRef = useRef<HTMLInputElement>(null);

  const sizePresets: Array<ComboOption<number>> = [
    { value: 128, label: '128', hint: tr('Small', '小图', '小') },
    { value: 192, label: '192' },
    { value: 256, label: '256', hint: tr('Best', '推荐', '推奨') },
    { value: 320, label: '320' },
    { value: 384, label: '384' },
    { value: 512, label: '512', hint: tr('HD', '高清', 'HD') },
    { value: 768, label: '768' },
    { value: 1024, label: '1024', hint: tr('Print', '印刷', '印刷') },
  ];

  const eccOptions: Array<SelectOption<'L' | 'M' | 'Q' | 'H'>> = [
    { value: 'L', label: tr('L (7% recovery)', 'L (7% 修复)', 'L (7% 復元)') },
    { value: 'M', label: tr('M (15% recovery)', 'M (15% 修复)', 'M (15% 復元)') },
    { value: 'Q', label: tr('Q (25% recovery)', 'Q (25% 修复)', 'Q (25% 復元)') },
    { value: 'H', label: tr('H (30% recovery)', 'H (30% 修复)', 'H (30% 復元)') },
  ];

  // Tab mode: Single vs Batch vs Decode
  const [tabMode, setTabMode] = useState<'single' | 'batch' | 'decode'>('single');

  // Decode QR state
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [isDecoding, setIsDecoding] = useState(false);
  const [decodeError, setDecodeError] = useState<string | null>(null);
  const [decodeResult, setDecodeResult] = useState<QrDecodeResult | null>(null);
  const [decodeHistory, setDecodeHistory] = useState<DecodeHistoryItem[]>([]);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Single QR state
  const [qrType, setQrType] = useState<QrType>('url');
  const [urlInput, setUrlInput] = useState('https://github.com');
  const [textInput, setTextInput] = useState('Hello from DevKit Studio');

  // Wi-Fi
  const [wifiSsid, setWifiSsid] = useState('DevTools_5G');
  const [wifiPassword, setWifiPassword] = useState('devtools2026');
  const [wifiSecurity, setWifiSecurity] = useState<'WPA' | 'WEP' | 'nopass'>('WPA');
  const [wifiHidden, setWifiHidden] = useState(false);

  // vCard
  const [vcardName, setVcardName] = useState('Alex Chen');
  const [vcardPhone, setVcardPhone] = useState('+1 555-0192');
  const [vcardEmail, setVcardEmail] = useState('developer@example.com');
  const [vcardCompany, setVcardCompany] = useState('Tech Innovations Inc.');
  const [vcardTitle, setVcardTitle] = useState('Senior Full-Stack Architect');
  const [vcardUrl, setVcardUrl] = useState('https://github.com/developer');

  // Email
  const [emailTo, setEmailTo] = useState('contact@example.com');
  const [emailSubject, setEmailSubject] = useState('Project Inquiry');
  const [emailBody, setEmailBody] = useState('Hi, I would like to learn more about your solution.');

  // SMS
  const [smsPhone, setSmsPhone] = useState('+1 555-0192');
  const [smsMessage, setSmsMessage] = useState('Your verification code is 892015.');

  // Tel
  const [telNumber, setTelNumber] = useState('400-888-9999');

  // Geo
  const [geoLat, setGeoLat] = useState('39.9042');
  const [geoLng, setGeoLng] = useState('116.4074');

  // Style Customization
  const [size, setSize] = useState(256);
  const [errorLevel, setErrorLevel] = useState<'L' | 'M' | 'Q' | 'H'>('M');
  const [fgColor, setFgColor] = useState('#000000');
  const [bgColor, setBgColor] = useState('#ffffff');
  const [margin, setMargin] = useState(2);
  const [qrStyle, setQrStyle] = useState<QrStyleConfig>(QR_STYLE_PRESETS[0]);
  const [isVerifyingScan, setIsVerifyingScan] = useState(false);

  // Batch Mode State
  const [batchInput, setBatchInput] = useState(
    'https://github.com\nhttps://google.com\nhttps://developer.mozilla.org\nhttps://react.dev\nhttps://tailwindcss.com'
  );
  const [batchItems, setBatchItems] = useState<BatchItem[]>([]);
  const [isGeneratingBatch, setIsGeneratingBatch] = useState(false);

  // Calculate single payload
  const singlePayload = React.useMemo(() => {
    switch (qrType) {
      case 'url':
        return urlInput;
      case 'text':
        return textInput;
      case 'wifi':
        return `WIFI:T:${wifiSecurity};S:${wifiSsid};P:${wifiPassword};H:${wifiHidden ? 'true' : 'false'};;`;
      case 'vcard':
        return `BEGIN:VCARD\nVERSION:3.0\nN:${vcardName}\nFN:${vcardName}\nORG:${vcardCompany}\nTITLE:${vcardTitle}\nTEL:${vcardPhone}\nEMAIL:${vcardEmail}\nURL:${vcardUrl}\nEND:VCARD`;
      case 'email':
        return `mailto:${emailTo}?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`;
      case 'sms':
        return `smsto:${smsPhone}:${smsMessage}`;
      case 'tel':
        return `tel:${telNumber}`;
      case 'geo':
        return `geo:${geoLat},${geoLng}`;
      default:
        return urlInput;
    }
  }, [
    qrType,
    urlInput,
    textInput,
    wifiSecurity,
    wifiSsid,
    wifiPassword,
    wifiHidden,
    vcardName,
    vcardCompany,
    vcardTitle,
    vcardPhone,
    vcardEmail,
    vcardUrl,
    emailTo,
    emailSubject,
    emailBody,
    smsPhone,
    smsMessage,
    telNumber,
    geoLat,
    geoLng,
  ]);

  // Build live stylized SVG string & safe data URL
  const { currentSvgString, previewSvgDataUrl, qrRenderError } = React.useMemo(() => {
    try {
      const svg = renderQrToSvgString(singlePayload, {
        size,
        margin,
        errorCorrectionLevel: errorLevel,
        style: { ...qrStyle, bgColor },
      });
      return {
        currentSvgString: svg,
        previewSvgDataUrl: svgStringToDataUrl(svg),
        qrRenderError: null as string | null,
      };
    } catch (err: any) {
      return {
        currentSvgString: '',
        previewSvgDataUrl: '',
        qrRenderError:
          err?.message ||
          tr(
            'Failed to generate QR code. Shorten the content or lower error correction.',
            '生成二维码失败，请缩短内容或调低容错率',
            'QRコードの生成に失敗しました。内容を短くするか誤り訂正レベルを下げてください。'
          ),
      };
    }
  }, [singlePayload, size, margin, errorLevel, qrStyle, bgColor, tr]);

  const handleSelectStylePreset = (preset: QrStyleConfig) => {
    setQrStyle((prev) => ({
      ...preset,
      // Keep user's custom logo, backdrop, rotation, margin, scene & text overlays when sampling presets
      customLogoUrl: prev.customLogoUrl,
      logoOptions: prev.logoOptions,
      centerIcon: prev.centerIcon === 'custom' && prev.customLogoUrl ? 'custom' : preset.centerIcon,
      foregroundImageUrl: undefined,
      backgroundImageUrl: prev.backgroundImageUrl,
      backgroundOpacity: prev.backgroundOpacity,
      transparentBg: prev.transparentBg,
      rotationDeg: prev.rotationDeg,
      outerMarginPx: prev.outerMarginPx,
      sceneStyle: prev.sceneStyle,
      sceneAccentColor: prev.sceneAccentColor,
      textConfig: prev.textConfig,
    }));
    setFgColor(preset.colors[0] || '#000000');
    setBgColor(preset.bgColor || '#ffffff');
    if (preset.centerIcon !== 'none' && errorLevel !== 'H') {
      setErrorLevel('H');
    }
  };

  const handleUploadCustomLogo = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      showToast(
        tr(
          'Please upload a valid image file for the center logo.',
          '请上传有效的图片文件作为中心 Logo',
          '中央ロゴ用の有効な画像ファイルを選択してください。'
        ),
        'error'
      );
      return;
    }
    try {
      const dataUrl = await fileToDataUrl(file);
      setQrStyle((prev) => ({
        ...prev,
        id: 'custom',
        centerIcon: 'custom',
        customLogoUrl: dataUrl,
      }));
      if (errorLevel !== 'H') setErrorLevel('H');
      showToast(
        tr(
          'Logo added. Error correction switched to H automatically.',
          '已添加自定义中心 Logo，并自动切换为 H 级容错',
          'ロゴを追加しました。誤り訂正レベルを自動で H に切り替えました。'
        ),
        'success'
      );
    } catch {
      showToast(tr('Failed to read logo image.', '读取 Logo 图片失败', 'ロゴ画像の読み込みに失敗しました。'), 'error');
    }
  };

  const handleVerifyCurrentScan = async () => {
    if (!currentSvgString) return;
    setIsVerifyingScan(true);
    try {
      const pngDataUrl = await svgStringToPngDataUrl(currentSvgString, Math.max(size, 360));
      const res = await decodeQrFromImageSource(pngDataUrl, 'current-qr.png', pngDataUrl.length, locale);
      showToast(
        tr(
          `Scannable (${res.parsed.kindLabel})`,
          `可正常识别（${res.parsed.kindLabel}）`,
          `読み取り可能（${res.parsed.kindLabel}）`
        ),
        'success'
      );
    } catch {
      showToast(
        tr(
          'Hard to scan. Raise error correction to H or increase contrast.',
          '当前样式较难识别，建议调高容错率至 H 或加深前景色对比度',
          '読み取りにくい状態です。誤り訂正を H に上げるかコントラストを強めてください。'
        ),
        'warning'
      );
    } finally {
      setIsVerifyingScan(false);
    }
  };

  // Generate Batch QR Codes
  const handleGenerateBatch = async () => {
    const lines = batchInput
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    if (lines.length === 0) {
      showToast(
        tr(
          'Enter at least one line to generate batch QR codes.',
          '请输入至少一行内容以生成批量二维码',
          '一括生成するには少なくとも 1 行入力してください。'
        ),
        'error'
      );
      return;
    }

    setIsGeneratingBatch(true);
    try {
      const items: BatchItem[] = [];
      for (let i = 0; i < lines.length; i++) {
        const text = lines[i];
        const svg = renderQrToSvgString(text, {
          size: 240,
          margin,
          errorCorrectionLevel: errorLevel,
          style: { ...qrStyle, bgColor },
        });
        const dataUrl = await svgStringToPngDataUrl(svg, 240);
        items.push({ id: `item-${i + 1}`, text, dataUrl });
      }
      setBatchItems(items);
      showToast(
        tr(
          `Generated ${items.length} QR codes.`,
          `成功批量生成 ${items.length} 个二维码`,
          `${items.length} 件のQRコードを生成しました。`
        ),
        'success'
      );
    } catch (e: any) {
      showToast(
        tr(
          `Batch generation failed: ${e.message}`,
          `生成批量二维码失败: ${e.message}`,
          `一括生成に失敗しました: ${e.message}`
        ),
        'error'
      );
    } finally {
      setIsGeneratingBatch(false);
    }
  };

  const handleDownloadSingle = async (format: 'png' | 'svg') => {
    if (!currentSvgString) return;
    if (format === 'png') {
      try {
        const blob = await svgStringToPngBlob(currentSvgString, size);
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `qrcode-${qrStyle.id}-${Date.now()}.png`;
        a.click();
        URL.revokeObjectURL(url);
        showToast(tr('PNG downloaded.', '已下载高清 PNG 格式二维码', 'PNG 画像をダウンロードしました。'), 'success');
      } catch (e: any) {
        showToast(
          tr(
            `PNG export failed: ${e?.message || ''}`,
            `导出 PNG 失败: ${e?.message || ''}`,
            `PNG 書き出しに失敗しました: ${e?.message || ''}`
          ),
          'error'
        );
      }
    } else {
      const blob = new Blob([currentSvgString], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `qrcode-${qrStyle.id}-${Date.now()}.svg`;
      a.click();
      URL.revokeObjectURL(url);
      showToast(tr('SVG downloaded.', '已下载 SVG 矢量格式二维码', 'SVG ファイルをダウンロードしました。'), 'success');
    }
  };

  const handleCopySingleImage = async () => {
    if (!currentSvgString) return;
    try {
      const blob = await svgStringToPngBlob(currentSvgString, size);
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': blob }),
      ]);
      showToast(
        tr('QR image copied to clipboard.', '二维码图片已成功复制到剪贴板！', 'QR画像をクリップボードにコピーしました。'),
        'success'
      );
    } catch {
      showToast(
        tr('Copy failed. Please use download instead.', '复制图片失败，请直接使用下载功能', 'コピーに失敗しました。ダウンロードをご利用ください。'),
        'error'
      );
    }
  };

  const handleDownloadBatchAll = () => {
    if (batchItems.length === 0) return;
    batchItems.forEach((item, index) => {
      setTimeout(() => {
        if (!item.dataUrl) return;
        const a = document.createElement('a');
        a.href = item.dataUrl;
        a.download = `qrcode-batch-${index + 1}.png`;
        a.click();
      }, index * 200);
    });
    showToast(
      tr(
        `Downloading ${batchItems.length} QR codes...`,
        `正在批量下载 ${batchItems.length} 个二维码...`,
        `${batchItems.length} 件のQRコードをダウンロード中...`
      )
    );
  };

  // Decode QR from File
  const processDecodeFile = async (file: File) => {
    if (!file.type.startsWith('image/') && !/\.(png|jpe?g|webp|gif|bmp|svg)$/i.test(file.name)) {
      setDecodeError(
        tr(
          'Please upload a valid image (PNG, JPG, WebP, SVG, GIF, or BMP).',
          '请上传有效的图片文件（支持 PNG、JPG、WebP、SVG、GIF、BMP）',
          '有効な画像ファイル (PNG, JPG, WebP, SVG, GIF, BMP) をアップロードしてください。'
        )
      );
      showToast(
        tr('Unsupported file format.', '不支持的文件格式，请上传图片文件', '未対応のファイル形式です。'),
        'error'
      );
      return;
    }

    setIsDecoding(true);
    setDecodeError(null);
    try {
      const dataUrl = await fileToDataUrl(file);
      const result = await decodeQrFromImageSource(dataUrl, file.name || 'pasted-image.png', file.size, locale);
      setDecodeResult(result);
      setDecodeHistory((prev) => [
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          time: new Date().toLocaleTimeString(getHtmlLang(locale), { hour12: false }),
          result,
        },
        ...prev.slice(0, 7),
      ]);
      showToast(
        tr(
          `Decoded (${result.parsed.kindLabel})`,
          `识别成功（${result.parsed.kindLabel}）`,
          `解析完了（${result.parsed.kindLabel}）`
        ),
        'success'
      );
    } catch (err: any) {
      setDecodeResult(null);
      const msg =
        err?.message ||
        tr('Could not decode QR code.', '未能识别出二维码内容', 'QRコードを解析できませんでした。');
      setDecodeError(msg);
      showToast(msg, 'error');
    } finally {
      setIsDecoding(false);
    }
  };

  // Support Ctrl+V / Cmd+V pasting QR image when in decode tab
  useEffect(() => {
    if (tabMode !== 'decode') return;
    const handleWindowPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            e.preventDefault();
            processDecodeFile(file);
            return;
          }
        }
      }
    };
    window.addEventListener('paste', handleWindowPaste);
    return () => window.removeEventListener('paste', handleWindowPaste);
  }, [tabMode, locale]);

  const handlePasteFromClipboardButton = async () => {
    if (!navigator.clipboard || !navigator.clipboard.read) {
      showToast(
        tr(
          'Clipboard image read is unsupported. Press Ctrl+V / Cmd+V instead.',
          '当前浏览器不支持按钮读取图片剪贴板，请直接按 Ctrl+V / Cmd+V 粘贴图片',
          'ボタンでの画像貼り付けに非対応です。Ctrl+V / Cmd+V で貼り付けてください。'
        ),
        'info'
      );
      return;
    }
    try {
      const clipboardItems = await navigator.clipboard.read();
      for (const item of clipboardItems) {
        const imageType = item.types.find((t) => t.startsWith('image/'));
        if (imageType) {
          const blob = await item.getType(imageType);
          const ext = imageType.split('/')[1] || 'png';
          const file = new File([blob], `clipboard-qr.${ext}`, { type: imageType });
          await processDecodeFile(file);
          return;
        }
      }
      showToast(
        tr(
          'No image found in clipboard.',
          '剪贴板中暂无图片，请先截图或复制二维码图片',
          'クリップボードに画像がありません。先にQR画像をコピーしてください。'
        ),
        'warning'
      );
    } catch {
      showToast(
        tr(
          'Unable to access clipboard. Press Ctrl+V / Cmd+V to paste.',
          '无法直接访问剪贴板，请按 Ctrl+V / Cmd+V 粘贴图片',
          'クリップボードにアクセスできません。Ctrl+V / Cmd+V で貼り付けてください。'
        ),
        'info'
      );
    }
  };

  const handleDecodeCurrentGenerated = async () => {
    if (!currentSvgString) {
      showToast(tr('Generator output is empty.', '当前生成器内容为空', '生成されたQRコードがありません。'), 'warning');
      return;
    }
    setIsDecoding(true);
    setDecodeError(null);
    try {
      const dataUrl = await svgStringToPngDataUrl(currentSvgString, Math.max(size, 360));
      const result = await decodeQrFromImageSource(dataUrl, `generated-${qrStyle.id}.png`, dataUrl.length, locale);
      setDecodeResult(result);
      setDecodeHistory((prev) => [
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          time: new Date().toLocaleTimeString(getHtmlLang(locale), { hour12: false }),
          result,
        },
        ...prev.slice(0, 7),
      ]);
      showToast(tr('Current QR decoded.', '已成功解析当前生成的二维码', '現在のQRコードを解析しました。'), 'success');
    } catch (err: any) {
      setDecodeError(err?.message || tr('Decode failed.', '解析失败', '解析に失敗しました。'));
      showToast(
        tr(
          'Failed to decode current QR. Raise error correction or contrast.',
          '解析当前二维码失败，请调高容错率或前景色对比度',
          '解析に失敗しました。誤り訂正レベルまたはコントラストを上げてください。'
        ),
        'error'
      );
    } finally {
      setIsDecoding(false);
    }
  };

  const handleDecodeSample = async (sample: (typeof DECODE_SAMPLE_ITEMS)[number]) => {
    const preset = QR_STYLE_PRESETS.find((p) => p.id === sample.presetId) || QR_STYLE_PRESETS[0];
    setIsDecoding(true);
    setDecodeError(null);
    try {
      const svg = renderQrToSvgString(sample.payload, {
        size: 380,
        margin: 2,
        errorCorrectionLevel: preset.centerIcon !== 'none' ? 'H' : 'M',
        style: preset,
      });
      const dataUrl = await svgStringToPngDataUrl(svg, 380);
      const result = await decodeQrFromImageSource(dataUrl, `${sample.id}.png`, dataUrl.length, locale);
      setDecodeResult(result);
      setDecodeHistory((prev) => [
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          time: new Date().toLocaleTimeString(getHtmlLang(locale), { hour12: false }),
          result,
        },
        ...prev.slice(0, 7),
      ]);
      showToast(
        tr(
          `Sample decoded (${result.parsed.kindLabel})`,
          `示例识别成功（${result.parsed.kindLabel}）`,
          `サンプルを解析しました（${result.parsed.kindLabel}）`
        ),
        'success'
      );
    } catch (err: any) {
      const msg = err?.message || tr('Sample decode failed.', '示例解析失败', 'サンプルの解析に失敗しました。');
      setDecodeError(msg);
      showToast(msg, 'error');
    } finally {
      setIsDecoding(false);
    }
  };

  const handleCopyDecodedText = async (text: string, key = 'raw') => {
    const ok = await copyTextToClipboard(text);
    if (!ok) return;
    setCopiedKey(key);
    showToast(t('common.copied'), 'success');
    setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 1800);
  };

  const handleImportToGenerator = (result: QrDecodeResult) => {
    const { parsed, rawText } = result;
    if (parsed.kind === 'url') {
      setQrType('url');
      setUrlInput(parsed.safeUrl || rawText);
    } else if (parsed.kind === 'wifi' && parsed.wifi) {
      setQrType('wifi');
      if (parsed.wifi.ssid) setWifiSsid(parsed.wifi.ssid);
      setWifiPassword(parsed.wifi.password);
      setWifiSecurity(parsed.wifi.security);
      setWifiHidden(parsed.wifi.hidden);
    } else {
      setQrType('text');
      setTextInput(rawText);
    }
    setTabMode('single');
    showToast(
      tr(
        'Imported into generator.',
        '已导入解析内容至单张生成器，可随时修改或重新导出',
        'ジェネレーターに読み込みました。'
      ),
      'success'
    );
  };

  const formatBytes = (bytes: number) => {
    if (!bytes) return '—';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <ToolLayout tool={toolMeta}>
      <div className="flex flex-col gap-4 w-full">
        {/* Top Mode Selector Tabs */}
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3 flex-wrap gap-3">
          <Tabs<'single' | 'batch' | 'decode'>
            value={tabMode}
            onChange={(next) => {
              setTabMode(next);
              if (next === 'batch' && batchItems.length === 0) {
                handleGenerateBatch();
              }
            }}
            items={[
              { id: 'single', label: t('qr.tab.single'), icon: <QrIcon className="w-3.5 h-3.5 shrink-0" /> },
              { id: 'batch', label: t('qr.tab.batch'), icon: <Layers className="w-3.5 h-3.5 shrink-0" /> },
              { id: 'decode', label: t('qr.tab.decode'), icon: <ScanLine className="w-3.5 h-3.5 shrink-0" /> },
            ]}
          />

          {tabMode === 'decode' ? (
            <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
              <span className="hidden sm:inline">{t('qr.decodeHint')}</span>
            </div>
          ) : (
            /* Quick Color Palette Themes */
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <span>{t('qr.colorTheme')}</span>
              {[
                { id: 'mono', fg: '#0f172a', bg: '#ffffff', name: 'Classic Mono' },
                { id: 'blue', fg: '#0284c7', bg: '#f0f9ff', name: 'Tech Blue' },
                { id: 'emerald', fg: '#059669', bg: '#ecfdf5', name: 'Emerald' },
                { id: 'amber', fg: '#d97706', bg: '#fffbeb', name: 'Amber Gold' },
                { id: 'rose', fg: '#e11d48', bg: '#fff1f2', name: 'Flame Red' },
                { id: 'violet', fg: '#7c3aed', bg: '#faf5ff', name: 'Neon Violet' },
              ].map((p) => {
                const themeName = getQrColorThemeName(locale, p.id, p.name);
                return (
                  <button
                    key={p.id}
                    onClick={() => {
                      setFgColor(p.fg);
                      setBgColor(p.bg);
                      setQrStyle((prev) => ({
                        ...prev,
                        fillMode: 'solid',
                        colors: [p.fg],
                        bgColor: p.bg,
                        eyeOuterColor: undefined,
                        eyeInnerColor: undefined,
                      }));
                    }}
                    title={themeName}
                    aria-label={themeName}
                    className="w-5 h-5 rounded-full border border-slate-300 dark:border-slate-700 flex items-center justify-center overflow-hidden transition-transform hover:scale-110 cursor-pointer"
                    style={{ background: p.bg }}
                  >
                    <div className="w-2.5 h-2.5 rounded-full" style={{ background: p.fg }} />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* SINGLE MODE */}
        {tabMode === 'single' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: Form & Types */}
            <div className="lg:col-span-7 flex flex-col gap-5">
              {/* QR Type Selector */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t('qr.protocolLabel')}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'url', label: t('qr.type.url'), icon: Globe },
                    { id: 'text', label: t('qr.type.text'), icon: AlignLeft },
                    { id: 'wifi', label: t('qr.type.wifi'), icon: Wifi },
                    { id: 'vcard', label: t('qr.type.vcard'), icon: Contact },
                    { id: 'email', label: t('qr.type.email'), icon: Mail },
                    { id: 'sms', label: t('qr.type.sms'), icon: MessageSquare },
                    { id: 'tel', label: t('qr.type.tel'), icon: Phone },
                    { id: 'geo', label: t('qr.type.geo'), icon: MapPin },
                  ].map((item) => {
                    const Icon = item.icon;
                    const active = qrType === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => setQrType(item.id as QrType)}
                        className={`flex flex-col items-center justify-center p-2.5 rounded-xl border text-xs gap-1.5 transition-[transform,background-color,border-color,color,box-shadow,opacity] ${
                          active
                            ? 'bg-cyan-500/10 border-cyan-500 text-cyan-600 dark:text-cyan-400 font-semibold shadow-xs'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="whitespace-nowrap shrink-0">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Dynamic Payload Inputs */}
              <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 flex flex-col gap-4 shadow-sm">
                {qrType === 'url' && (
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      {tr('URL (with scheme)', 'URL 网址 (自动添加协议头)', 'URL (プロトコル付き)')}
                    </label>
                    <input
                      type="url"
                      value={urlInput}
                      onChange={(e) => setUrlInput(e.target.value)}
                      placeholder="https://example.com"
                      className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
                    />
                  </div>
                )}

                {qrType === 'text' && (
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      {tr('Text content (multiline supported)', '文本内容 (支持多行)', 'テキスト内容（複数行対応）')}
                    </label>
                    <textarea
                      rows={4}
                      value={textInput}
                      onChange={(e) => setTextInput(e.target.value)}
                      placeholder={tr('Enter any text to encode...', '输入任意要编码的内容...', 'エンコードするテキストを入力...')}
                      className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)] resize-none font-mono"
                    />
                  </div>
                )}

                {qrType === 'wifi' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        {tr('Network name (SSID)', '无线网络名称 (SSID)', 'ネットワーク名 (SSID)')}
                      </label>
                      <input
                        type="text"
                        value={wifiSsid}
                        onChange={(e) => setWifiSsid(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        {tr('Wi-Fi password', 'Wi-Fi 密码', 'Wi-Fi パスワード')}
                      </label>
                      <input
                        type="text"
                        value={wifiPassword}
                        onChange={(e) => setWifiPassword(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        {tr('Security type', '加密类型', '暗号化方式')}
                      </label>
                      <select
                        value={wifiSecurity}
                        onChange={(e) => setWifiSecurity(e.target.value as any)}
                        className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                      >
                        <option value="WPA">WPA / WPA2 / WPA3</option>
                        <option value="WEP">WEP</option>
                        <option value="nopass">{tr('None (Open network)', '无密码 (开放网络)', 'なし（オープン）')}</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2 flex items-center gap-2 mt-1">
                      <input
                        type="checkbox"
                        id="wifi-hidden"
                        checked={wifiHidden}
                        onChange={(e) => setWifiHidden(e.target.checked)}
                        className="rounded"
                      />
                      <label
                        htmlFor="wifi-hidden"
                        className="text-xs text-slate-600 dark:text-slate-400 cursor-pointer"
                      >
                        {tr('Hidden network (SSID)', '隐藏网络 (SSID)', 'ステルスネットワーク (SSID)')}
                      </label>
                    </div>
                  </div>
                )}

                {qrType === 'vcard' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        {tr('Full name', '姓名', '氏名')}
                      </label>
                      <input
                        type="text"
                        value={vcardName}
                        onChange={(e) => setVcardName(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        {tr('Phone number', '手机号码', '電話番号')}
                      </label>
                      <input
                        type="tel"
                        value={vcardPhone}
                        onChange={(e) => setVcardPhone(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        {tr('Email', '电子邮箱', 'メールアドレス')}
                      </label>
                      <input
                        type="email"
                        value={vcardEmail}
                        onChange={(e) => setVcardEmail(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        {tr('Organization', '公司机构', '会社・組織')}
                      </label>
                      <input
                        type="text"
                        value={vcardCompany}
                        onChange={(e) => setVcardCompany(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        {tr('Job title', '职务职称', '役職')}
                      </label>
                      <input
                        type="text"
                        value={vcardTitle}
                        onChange={(e) => setVcardTitle(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        {tr('Website', '个人主页', 'Webサイト')}
                      </label>
                      <input
                        type="url"
                        value={vcardUrl}
                        onChange={(e) => setVcardUrl(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                      />
                    </div>
                  </div>
                )}

                {qrType === 'email' && (
                  <div className="flex flex-col gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        {tr('Recipient email', '收件人邮箱', '宛先メールアドレス')}
                      </label>
                      <input
                        type="email"
                        value={emailTo}
                        onChange={(e) => setEmailTo(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        {tr('Subject', '邮件主题', '件名')}
                      </label>
                      <input
                        type="text"
                        value={emailSubject}
                        onChange={(e) => setEmailSubject(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        {tr('Message body', '预设正文', '本文')}
                      </label>
                      <textarea
                        rows={2}
                        value={emailBody}
                        onChange={(e) => setEmailBody(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm resize-none"
                      />
                    </div>
                  </div>
                )}

                {qrType === 'sms' && (
                  <div className="flex flex-col gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        {tr('Recipient number', '接收号码', '宛先電話番号')}
                      </label>
                      <input
                        type="tel"
                        value={smsPhone}
                        onChange={(e) => setSmsPhone(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        {tr('SMS text', '短信文本', 'SMS 本文')}
                      </label>
                      <textarea
                        rows={2}
                        value={smsMessage}
                        onChange={(e) => setSmsMessage(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm resize-none"
                      />
                    </div>
                  </div>
                )}

                {qrType === 'tel' && (
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      {tr('Phone number (tap to call)', '电话号码 (扫码可一键呼出)', '電話番号（スキャンで発信）')}
                    </label>
                    <input
                      type="tel"
                      value={telNumber}
                      onChange={(e) => setTelNumber(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-mono"
                    />
                  </div>
                )}

                {qrType === 'geo' && (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        {tr('Latitude', '纬度 (Latitude)', '緯度 (Latitude)')}
                      </label>
                      <input
                        type="text"
                        value={geoLat}
                        onChange={(e) => setGeoLat(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        {tr('Longitude', '经度 (Longitude)', '経度 (Longitude)')}
                      </label>
                      <input
                        type="text"
                        value={geoLng}
                        onChange={(e) => setGeoLng(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-mono"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Stylized QR Presets Gallery */}
              <HeadlessDisclosure
                as="div"
                className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 flex flex-col gap-3 shadow-sm"
              >
                {({ open }) => (
                  <>
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2">
                        <Palette className="w-4 h-4 shrink-0" style={{ color: 'var(--primary)' }} />
                        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                          {t('qr.presetsTitle', { count: QR_STYLE_PRESETS.length })}
                        </span>
                      </div>
                      <HeadlessDisclosureButton
                        className="flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                      >
                        <SlidersHorizontal className="w-3 h-3" />
                        <span>{t('qr.customizeToggle')}</span>
                        <ChevronDown
                          className={`w-3 h-3 transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
                        />
                      </HeadlessDisclosureButton>
                    </div>

                    <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-2 max-h-[276px] overflow-y-auto p-1 pr-2">
                      {QR_STYLE_PRESETS.map((preset) => (
                        <PresetThumbnail
                          key={preset.id}
                          preset={preset}
                          label={getQrPresetName(locale, preset.id, preset.name)}
                          active={qrStyle.id === preset.id}
                          onSelect={() => handleSelectStylePreset(preset)}
                        />
                      ))}
                    </div>

                    {/* Expandable Custom Style Controls */}
                    <HeadlessDisclosurePanel className="pt-3 border-t border-slate-100 dark:border-slate-800">
                      <QrCustomizePanel
                        qrStyle={qrStyle}
                        setQrStyle={setQrStyle}
                        fgColor={fgColor}
                        errorLevel={errorLevel}
                        setErrorLevel={setErrorLevel}
                        logoFileInputRef={logoFileInputRef}
                        onUploadCustomLogo={handleUploadCustomLogo}
                        showToast={showToast}
                      />
                    </HeadlessDisclosurePanel>
                  </>
                )}
              </HeadlessDisclosure>

              {/* QR Options Card */}
              <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <Combobox<number>
                    label={t('qr.sizeLabel')}
                    value={size}
                    onChange={setSize}
                    options={sizePresets}
                    size="sm"
                    suffix="px"
                    inputMode="numeric"
                    placeholder="128–1024"
                    helperText={t('qr.sizeHelper')}
                    displayValue={(v) => String(v)}
                    parseCustomValue={(raw) => {
                      const cleaned = raw.replace(/[^\d]/g, '');
                      if (!cleaned) return null;
                      const n = Number(cleaned);
                      if (!Number.isFinite(n)) return null;
                      return Math.min(1024, Math.max(128, Math.round(n)));
                    }}
                  />
                </div>

                <div>
                  <Select<'L' | 'M' | 'Q' | 'H'>
                    label={t('qr.eccLabel')}
                    value={errorLevel}
                    onChange={setErrorLevel}
                    options={eccOptions}
                    size="sm"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 dark:text-slate-400 mb-1">{t('qr.fgColor')}</label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={fgColor}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFgColor(val);
                        setQrStyle((prev) => {
                          const next = [...prev.colors];
                          next[0] = val;
                          return { ...prev, colors: next };
                        });
                      }}
                      className="w-6 h-6 rounded cursor-pointer border-0"
                    />
                    <input
                      type="text"
                      value={fgColor}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFgColor(val);
                        setQrStyle((prev) => {
                          const next = [...prev.colors];
                          next[0] = val;
                          return { ...prev, colors: next };
                        });
                      }}
                      className="w-16 px-1.5 py-0.5 rounded bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-[10px]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-600 dark:text-slate-400 mb-1">{t('qr.bgColor')}</label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={bgColor}
                      onChange={(e) => {
                        const val = e.target.value;
                        setBgColor(val);
                        setQrStyle((prev) => ({ ...prev, bgColor: val }));
                      }}
                      className="w-6 h-6 rounded cursor-pointer border-0"
                    />
                    <input
                      type="text"
                      value={bgColor}
                      onChange={(e) => {
                        const val = e.target.value;
                        setBgColor(val);
                        setQrStyle((prev) => ({ ...prev, bgColor: val }));
                      }}
                      className="w-16 px-1.5 py-0.5 rounded bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-[10px]"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Interactive Vector Preview & Export */}
            <div className="lg:col-span-5 lg:sticky lg:top-4 self-start flex flex-col items-center justify-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm gap-4">
              <div className="flex items-center justify-between w-full gap-2">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  {t('qr.previewTitle')}
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                    {size}×{size}
                  </span>
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    {qrStyle.id === 'custom'
                      ? t('qr.customStyle')
                      : getQrPresetName(locale, qrStyle.id, qrStyle.name)}
                  </span>
                </div>
              </div>

              {/* QR SVG Display */}
              <div
                className={`p-3 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-md transition-[transform,background-color,border-color,color,box-shadow,opacity] flex items-center justify-center w-full max-w-[320px] min-h-[260px] ${
                  qrStyle.transparentBg
                    ? 'bg-[repeating-conic-gradient(#e2e8f0_0%_25%,#ffffff_0%_50%)] dark:bg-[repeating-conic-gradient(#1e293b_0%_25%,#0f172a_0%_50%)] bg-[length:16px_16px]'
                    : ''
                }`}
                style={!qrStyle.transparentBg ? { backgroundColor: bgColor } : undefined}
              >
                {qrRenderError ? (
                  <div className="text-xs text-rose-500 text-center px-4">{qrRenderError}</div>
                ) : (
                  previewSvgDataUrl && (
                    <img
                      src={previewSvgDataUrl}
                      alt="Styled QR Code Preview"
                      className="rounded-lg w-full max-h-[360px] object-contain"
                    />
                  )
                )}
              </div>

              {/* Payload Summary preview */}
              <div className="w-full bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl border border-slate-200 dark:border-slate-700/60 text-xs">
                <div className="text-slate-400 text-[10px] mb-1">{t('qr.encodedLabel')}</div>
                <div className="font-mono text-slate-700 dark:text-slate-300 break-all line-clamp-2 select-all">
                  {singlePayload}
                </div>
              </div>

              {/* Export Buttons */}
              <div className="flex flex-wrap items-center justify-center gap-2 w-full">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => handleDownloadSingle('png')}
                  leftIcon={<Download className="w-4 h-4" />}
                >
                  {t('qr.downloadPng')}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => handleDownloadSingle('svg')}
                  leftIcon={<Download className="w-4 h-4" />}
                >
                  {t('qr.downloadSvg')}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleCopySingleImage}
                  leftIcon={<Copy className="w-4 h-4" />}
                >
                  {t('qr.copyImage')}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleVerifyCurrentScan}
                  disabled={isVerifyingScan}
                  leftIcon={<ScanLine className="w-4 h-4" />}
                >
                  {isVerifyingScan ? t('qr.verifying') : t('qr.verifyScan')}
                </Button>
              </div>
            </div>
          </div>
        ) : tabMode === 'batch' ? (
          /* BATCH GENERATION MODE */
          <div className="flex flex-col gap-6">
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                    {tr('Batch QR Input (one per line)', '批量二维码输入 (每行一条数据)', '一括QR入力（1行1件）')}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {tr(
                      'Paste multiple URLs, SKUs, Wi-Fi strings, or plain text lines.',
                      '支持直接粘贴多行 URL、商品编码、Wi-Fi 或纯文本',
                      '複数の URL・コード・Wi-Fi・テキストを貼り付けできます。'
                    )}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="xs"
                    onClick={() => setBatchInput('')}
                    leftIcon={<Trash2 className="w-3.5 h-3.5" />}
                  >
                    {tr('Clear', '清空输入', 'クリア')}
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={handleGenerateBatch}
                    disabled={isGeneratingBatch}
                    leftIcon={<Sparkles className="w-4 h-4" />}
                  >
                    {isGeneratingBatch
                      ? tr('Generating...', '正在批量生成...', '生成中...')
                      : tr('Generate batch', '立即批量生成', '一括生成')}
                  </Button>
                </div>
              </div>

              <textarea
                rows={5}
                value={batchInput}
                onChange={(e) => setBatchInput(e.target.value)}
                placeholder="https://example.com/item/1&#10;https://example.com/item/2&#10;https://example.com/item/3"
                className="w-full p-3 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono leading-relaxed focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
              />
            </div>

            {/* Batch Results Grid */}
            {batchItems.length > 0 && (
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                      {tr(
                        `Results (${batchItems.length} QR codes)`,
                        `生成结果 (${batchItems.length} 个二维码)`,
                        `生成結果（${batchItems.length} 件）`
                      )}
                    </span>
                  </div>

                  <Button
                    variant="primary"
                    size="sm"
                    onClick={handleDownloadBatchAll}
                    leftIcon={<Download className="w-4 h-4" />}
                  >
                    {tr(
                      `Download all (${batchItems.length})`,
                      `全部导出下载 (${batchItems.length})`,
                      `すべてダウンロード (${batchItems.length})`
                    )}
                  </Button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {batchItems.map((item, idx) => (
                    <div
                      key={item.id}
                      className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-3 shadow-sm flex flex-col items-center gap-2 group hover:border-cyan-500/50 transition-[transform,background-color,border-color,color,box-shadow,opacity]"
                    >
                      <div className="w-full flex items-center justify-between text-[11px] text-slate-400">
                        <span className="font-mono font-semibold" style={{ color: 'var(--primary)' }}>
                          #{idx + 1}
                        </span>
                        <button
                          onClick={() => {
                            if (item.dataUrl) {
                              const a = document.createElement('a');
                              a.href = item.dataUrl;
                              a.download = `qrcode-${idx + 1}.png`;
                              a.click();
                              showToast(tr(`Downloaded #${idx + 1}`, `已下载 #${idx + 1} 二维码`, `#${idx + 1} をダウンロードしました`));
                            }
                          }}
                          className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-1"
                          title={tr('Download single', '下载单张', '単体ダウンロード')}
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {item.dataUrl ? (
                        <img
                          src={item.dataUrl}
                          alt={`QR Code ${idx + 1}`}
                          className="w-32 h-32 rounded-lg border border-slate-100 dark:border-slate-800"
                        />
                      ) : (
                        <div className="w-32 h-32 rounded-lg bg-slate-100 dark:bg-slate-800 animate-pulse" />
                      )}

                      <div
                        className="text-[10px] font-mono text-slate-500 dark:text-slate-400 text-center truncate w-full px-1"
                        title={item.text}
                      >
                        {item.text}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          /* DECODE / RECOGNIZE MODE */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left Column: Image Upload / Dropzone / Preview */}
            <div className="lg:col-span-5 flex flex-col gap-4">
              <div
                className={`rounded-2xl border p-4 transition-[transform,background-color,border-color,color,box-shadow,opacity] ${
                  crystalGlass
                    ? 'bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl border-cyan-200/60 dark:border-cyan-900/40'
                    : 'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800/90'
                } shadow-xs`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <ImageIcon className="w-4 h-4 text-cyan-500" />
                    <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                      {tr('Upload or drop QR image', '上传或拖拽二维码图片', 'QR画像をアップロードまたはドロップ')}
                    </span>
                  </div>
                  {(decodeResult || decodeError) && (
                    <button
                      type="button"
                      onClick={() => {
                        setDecodeResult(null);
                        setDecodeError(null);
                      }}
                      className="text-[11px] text-slate-400 hover:text-rose-500 flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <Trash2 className="w-3 h-3" />
                      {tr('Clear image', '清除图片', 'クリア')}
                    </button>
                  )}
                </div>

                {/* Hidden file input */}
                <input
                  ref={decodeFileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      processDecodeFile(file);
                    }
                    e.target.value = '';
                  }}
                />

                {/* Drag & Drop Area */}
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDraggingFile(true);
                  }}
                  onDragLeave={(e) => {
                    e.preventDefault();
                    setIsDraggingFile(false);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDraggingFile(false);
                    const file = e.dataTransfer.files?.[0];
                    if (file) processDecodeFile(file);
                  }}
                  onClick={() => decodeFileInputRef.current?.click()}
                  className={`relative rounded-xl border-2 border-dashed transition-[transform,background-color,border-color,color,box-shadow,opacity] cursor-pointer overflow-hidden flex flex-col items-center justify-center p-5 min-h-[240px] ${
                    isDraggingFile
                      ? 'border-cyan-500 bg-cyan-50/70 dark:bg-cyan-950/40 scale-[0.99]'
                      : 'border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-950/50 hover:border-cyan-400 dark:hover:border-cyan-600 hover:bg-cyan-50/30 dark:hover:bg-cyan-950/20'
                  }`}
                >
                  {isDecoding ? (
                    <div className="flex flex-col items-center gap-2.5 text-cyan-600 dark:text-cyan-400">
                      <ScanLine className="w-8 h-8 animate-pulse" />
                      <span className="text-xs font-semibold">
                        {tr('Running multi-scale decoding...', '正在进行多尺度解码分析...', 'マルチスケール解析中...')}
                      </span>
                    </div>
                  ) : decodeResult ? (
                    <div className="flex flex-col items-center gap-3 w-full">
                      <div className="relative max-w-full max-h-[240px] rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 bg-white shadow-xs">
                        <img
                          src={decodeResult.previewUrl}
                          alt="Uploaded QR Preview"
                          className="max-h-[220px] w-auto object-contain block"
                        />
                        {decodeResult.location && (
                          <svg
                            viewBox={`0 0 ${decodeResult.imageWidth} ${decodeResult.imageHeight}`}
                            className="absolute inset-0 w-full h-full pointer-events-none"
                            preserveAspectRatio="xMidYMid meet"
                          >
                            <polygon
                              points={`${decodeResult.location.topLeft.x},${decodeResult.location.topLeft.y} ${decodeResult.location.topRight.x},${decodeResult.location.topRight.y} ${decodeResult.location.bottomRight.x},${decodeResult.location.bottomRight.y} ${decodeResult.location.bottomLeft.x},${decodeResult.location.bottomLeft.y}`}
                              fill="rgba(6, 182, 212, 0.14)"
                              stroke="#06b6d4"
                              strokeWidth={Math.max(2, Math.round(Math.max(decodeResult.imageWidth, decodeResult.imageHeight) / 110))}
                              strokeLinejoin="round"
                            />
                          </svg>
                        )}
                      </div>
                      <div className="flex items-center justify-between w-full text-[11px] text-slate-500 dark:text-slate-400 px-1 gap-2">
                        <span className="truncate font-medium">{decodeResult.fileName}</span>
                        <span className="font-mono shrink-0">
                          {decodeResult.imageWidth}×{decodeResult.imageHeight} · {formatBytes(decodeResult.fileSize)}
                        </span>
                      </div>
                      <span className="text-[11px] text-cyan-600 dark:text-cyan-400 font-medium">
                        {tr('Click or drop a new image to decode again', '点击或拖拽新图片即可重新识别', 'クリックまたはドロップで再解析')}
                      </span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center text-center gap-2.5 max-w-xs">
                      <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 text-cyan-500 flex items-center justify-center border border-cyan-500/20">
                        <Upload className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                          {tr(
                            'Click to browse, drop an image, or press Ctrl+V',
                            '点击选择、拖拽图片到此处，或直接 Ctrl+V 粘贴',
                            '画像を選択・ドロップ、または Ctrl+V で貼り付け'
                          )}
                        </p>
                        <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                          {tr(
                            'Detects URLs, text, Wi-Fi, vCard, and JSON — including tight crops and inverted codes.',
                            '支持自动识别网址 URL、纯文本、Wi-Fi 配网、vCard 电子名片、JSON 等格式，无白边截图或高反差反色二维码亦可识别',
                            'URL・テキスト・Wi-Fi・vCard・JSON に対応。余白なしや反転コードも解析できます。'
                          )}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Action buttons under dropzone */}
                <div className="flex flex-wrap items-center gap-2 mt-3">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => decodeFileInputRef.current?.click()}
                    leftIcon={<Upload className="w-3.5 h-3.5" />}
                  >
                    {tr('Upload image', '上传图片', '画像を選択')}
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={handlePasteFromClipboardButton}
                    leftIcon={<ClipboardPaste className="w-3.5 h-3.5 text-cyan-500" />}
                  >
                    {tr('Paste from clipboard', '粘贴剪贴板图片', 'クリップボードから貼付')}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleDecodeCurrentGenerated}
                    leftIcon={<Sparkles className="w-3.5 h-3.5 text-emerald-500" />}
                  >
                    {tr('Test current QR', '测试当前生成码', '現在のQRをテスト')}
                  </Button>
                </div>

                {/* Quick sample QR codes for testing decode */}
                <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-2">
                    {tr('Or try a sample QR code:', '或点击示例二维码快速体验识别：', 'サンプルQRコードで試す：')}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {DECODE_SAMPLE_ITEMS.map((sample) => (
                      <button
                        key={sample.id}
                        type="button"
                        onClick={() => handleDecodeSample(sample)}
                        className="px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 hover:border-cyan-400 text-[11px] font-medium text-slate-700 dark:text-slate-300 transition-colors cursor-pointer truncate"
                      >
                        {getQrDecodeSampleLabel(locale, sample.id, sample.id)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Decoded Output & History */}
            <div className="lg:col-span-7 flex flex-col gap-4">
              {decodeError ? (
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-rose-200 dark:border-rose-900/60 p-6 shadow-xs flex flex-col items-center text-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center">
                    <AlertCircle className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {tr('No valid QR code found', '未识别到有效二维码', '有効なQRコードが見つかりません')}
                    </h3>
                    <p className="text-xs text-rose-600 dark:text-rose-400 mt-1 max-w-md">
                      {decodeError}
                    </p>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/60 rounded-xl p-3 text-left max-w-md w-full space-y-1">
                    <div className="font-semibold text-slate-700 dark:text-slate-300">
                      {tr('Troubleshooting tips:', '排查建议：', '確認ポイント：')}
                    </div>
                    <div>{tr('1. Keep all three corner finder squares visible and uncropped.', '1. 确保二维码三个定位角（回字形方块）完整且无严重裁剪缺失；', '1. 3つの位置検出パターンが欠けていないか確認してください。')}</div>
                    <div>{tr('2. Avoid heavy glare, blur, or steep tilt angles.', '2. 尽量避免强反光、过度模糊或过于倾斜的拍摄角度；', '2. 強い反射やピンボケ、大きな傾きを避けてください。')}</div>
                    <div>{tr('3. Crop to a single QR code if the image contains several.', '3. 若图中包含多个二维码，建议裁剪单个二维码后再上传识别。', '3. 複数のコードがある場合は 1 つずつ切り抜いてお試しください。')}</div>
                  </div>
                </div>
              ) : decodeResult ? (
                <div
                  className={`rounded-2xl border p-5 shadow-xs space-y-4 ${
                    crystalGlass
                      ? 'bg-white/75 dark:bg-slate-900/75 backdrop-blur-xl border-cyan-200/60 dark:border-cyan-900/40'
                      : 'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800/90'
                  }`}
                >
                  {/* Result Header */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                        {tr('QR code decoded', '二维码解析成功', 'QRコードを解析しました')}
                      </span>
                      <Badge
                        variant={decodeResult.parsed.kind === 'url' ? 'info' : 'success'}
                        size="sm"
                        className="text-[11px]"
                      >
                        {decodeResult.parsed.kindLabel}
                      </Badge>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Button
                        variant="primary"
                        size="xs"
                        onClick={() => handleCopyDecodedText(decodeResult.rawText, 'raw')}
                        leftIcon={
                          copiedKey === 'raw' ? (
                            <Check className="w-3.5 h-3.5" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )
                        }
                      >
                        {copiedKey === 'raw' ? t('common.copied') : tr('Copy result', '复制结果', '結果をコピー')}
                      </Button>
                      <Button
                        variant="secondary"
                        size="xs"
                        onClick={() => handleImportToGenerator(decodeResult)}
                        leftIcon={<ArrowRightLeft className="w-3.5 h-3.5 text-cyan-500" />}
                      >
                        {tr('Edit in generator', '导入生成器编辑', 'ジェネレーターで編集')}
                      </Button>
                    </div>
                  </div>

                  {/* URL Highlight Card */}
                  {decodeResult.parsed.kind === 'url' && decodeResult.parsed.safeUrl && (
                    <div className="p-3.5 rounded-xl bg-cyan-50/80 dark:bg-cyan-950/35 border border-cyan-200/80 dark:border-cyan-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <Link2 className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <div className="text-[11px] font-semibold text-cyan-700 dark:text-cyan-300">
                            {tr('Detected web URL', '检测到可访问网址 (URL)', 'URL を検出しました')}
                          </div>
                          <a
                            href={decodeResult.parsed.safeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs font-mono text-cyan-900 dark:text-cyan-100 hover:underline break-all"
                          >
                            {decodeResult.parsed.safeUrl}
                          </a>
                        </div>
                      </div>
                      <a
                        href={decodeResult.parsed.safeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-600 text-white text-xs font-semibold shrink-0 transition-colors shadow-xs"
                      >
                        <span>{tr('Open link', '打开链接', 'リンクを開く')}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  )}

                  {/* Structured Fields Card (Wi-Fi / vCard / Email / SMS / Tel / Geo) */}
                  {decodeResult.parsed.fields && decodeResult.parsed.fields.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {decodeResult.parsed.fields.map((field, idx) => (
                        <div
                          key={idx}
                          className="p-2.5 rounded-xl bg-slate-50/90 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="text-[10px] text-slate-400 font-medium">
                              {field.label}
                            </div>
                            <div className="text-xs font-mono font-semibold text-slate-800 dark:text-slate-100 break-all">
                              {field.value}
                            </div>
                          </div>
                          {field.copyable && (
                            <button
                              type="button"
                              onClick={() => handleCopyDecodedText(field.value, `field-${idx}`)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-cyan-500 hover:bg-slate-200/60 dark:hover:bg-slate-700/60 shrink-0 cursor-pointer transition-colors"
                              title={tr(`Copy ${field.label}`, `复制${field.label}`, `${field.label}をコピー`)}
                            >
                              {copiedKey === `field-${idx}` ? (
                                <Check className="w-3.5 h-3.5 text-emerald-500" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Formatted JSON View if JSON */}
                  {decodeResult.parsed.formattedJson && (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-300">
                        <span>{tr('Formatted JSON preview', '格式化 JSON 预览', '整形 JSON プレビュー')}</span>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyDecodedText(decodeResult.parsed.formattedJson!, 'json')
                          }
                          className="text-[11px] text-cyan-600 dark:text-cyan-400 hover:underline cursor-pointer"
                        >
                          {copiedKey === 'json'
                            ? tr('Copied JSON', '已复制 JSON', 'JSON をコピーしました')
                            : tr('Copy formatted JSON', '复制格式化 JSON', '整形 JSON をコピー')}
                        </button>
                      </div>
                      <pre className="p-3 rounded-xl bg-slate-950 text-slate-100 font-mono text-xs overflow-x-auto max-h-48 select-all">
                        <code>{decodeResult.parsed.formattedJson}</code>
                      </pre>
                    </div>
                  )}

                  {/* Raw Decoded Text Output */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                      <span className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300">
                        <FileText className="w-3.5 h-3.5 text-cyan-500" />
                        {tr('Raw decoded text', '原始解析文本', '解析テキスト（原文）')}
                      </span>
                      <span className="font-mono text-[11px]">
                        {tr(
                          `${decodeResult.rawText.length} chars`,
                          `${decodeResult.rawText.length} 字符`,
                          `${decodeResult.rawText.length} 文字`
                        )}
                      </span>
                    </div>
                    <textarea
                      readOnly
                      rows={4}
                      value={decodeResult.rawText}
                      className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 font-mono text-xs text-slate-800 dark:text-slate-100 select-all focus:outline-none focus:ring-2 focus:ring-cyan-500/30 resize-y"
                    />
                  </div>
                </div>
              ) : (
                <div
                  className={`rounded-2xl border p-7 flex flex-col items-center justify-center text-center gap-3 min-h-[300px] ${
                    crystalGlass
                      ? 'bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl border-cyan-200/50 dark:border-cyan-900/30'
                      : 'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800/90'
                  }`}
                >
                  <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-cyan-500 flex items-center justify-center">
                    <ScanLine className="w-6 h-6" />
                  </div>
                  <div className="space-y-1 max-w-sm">
                    <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                      {tr('Ready to decode', '等待上传二维码图片', 'QR画像のアップロード待ち')}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      {tr(
                        'All decoding runs locally in your browser — images never leave your device. URLs, text, Wi-Fi, vCards, and JSON are parsed automatically.',
                        '所有解析均在本地浏览器纯前端完成，图片不会上传至任何服务器，安全可靠。上传后将自动提取并识别 URL 链接、纯文本、Wi-Fi、电子名片等结构化内容。',
                        '解析はすべてブラウザ内で完結し、画像は送信されません。URL・テキスト・Wi-Fi・vCard・JSON を自動判別します。'
                      )}
                    </p>
                  </div>
                </div>
              )}

              {/* Decode History */}
              {decodeHistory.length > 0 && (
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800/90 p-4 shadow-2xs space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                      <History className="w-3.5 h-3.5 text-cyan-500" />
                      {tr(
                        `Session history (${decodeHistory.length})`,
                        `本次解析记录 (${decodeHistory.length})`,
                        `解析履歴（${decodeHistory.length}）`
                      )}
                    </span>
                    <button
                      type="button"
                      onClick={() => setDecodeHistory([])}
                      className="text-[11px] text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 cursor-pointer"
                    >
                      {tr('Clear history', '清空记录', '履歴をクリア')}
                    </button>
                  </div>
                  <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                    {decodeHistory.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => {
                          setDecodeResult(item.result);
                          setDecodeError(null);
                        }}
                        className="flex items-center justify-between gap-3 p-2 rounded-xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800 hover:border-cyan-400/60 cursor-pointer transition-colors"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-[10px] font-mono text-slate-400 shrink-0">
                            {item.time}
                          </span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 font-medium shrink-0">
                            {item.result.parsed.kindLabel}
                          </span>
                          <span className="text-xs font-mono text-slate-700 dark:text-slate-200 truncate">
                            {item.result.rawText}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCopyDecodedText(item.result.rawText, `hist-${item.id}`);
                          }}
                          className="p-1 rounded-md text-slate-400 hover:text-cyan-500 shrink-0 cursor-pointer"
                          title={tr('Copy text', '复制文本', 'テキストをコピー')}
                        >
                          {copiedKey === `hist-${item.id}` ? (
                            <Check className="w-3.5 h-3.5 text-emerald-500" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
};
