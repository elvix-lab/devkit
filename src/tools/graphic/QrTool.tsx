import React, { useState, useEffect, useRef } from 'react';
import { ToolLayout } from '../../components/common/ToolLayout';
import { TOOLS_LIST } from '../registry';
import { useApp } from '../../context/AppContext';
import QRCode from 'qrcode';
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
} from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { copyTextToClipboard } from '../../utils/clipboard';
import {
  decodeQrFromImageSource,
  fileToDataUrl,
  QrDecodeResult,
} from '../../utils/qrDecoder';

const toolMeta = TOOLS_LIST.find((t) => t.id === 'qrcode-tool' || t.id === 'qrcode-generator')!;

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
  const { showToast, crystalGlass } = useApp();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const decodeFileInputRef = useRef<HTMLInputElement>(null);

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
  const [textInput, setTextInput] = useState('欢迎使用全能开发与设计工具箱');

  // Wi-Fi
  const [wifiSsid, setWifiSsid] = useState('DevTools_5G');
  const [wifiPassword, setWifiPassword] = useState('devtools2025');
  const [wifiSecurity, setWifiSecurity] = useState<'WPA' | 'WEP' | 'nopass'>('WPA');
  const [wifiHidden, setWifiHidden] = useState(false);

  // vCard
  const [vcardName, setVcardName] = useState('张工 (Dev)');
  const [vcardPhone, setVcardPhone] = useState('13800138000');
  const [vcardEmail, setVcardEmail] = useState('developer@example.com');
  const [vcardCompany, setVcardCompany] = useState('Tech Innovations Inc.');
  const [vcardTitle, setVcardTitle] = useState('Senior FullStack Architect');
  const [vcardUrl, setVcardUrl] = useState('https://github.com/developer');

  // Email
  const [emailTo, setEmailTo] = useState('contact@example.com');
  const [emailSubject, setEmailSubject] = useState('项目合作咨询');
  const [emailBody, setEmailBody] = useState('您好，我想了解更多技术方案。');

  // SMS
  const [smsPhone, setSmsPhone] = useState('13800138000');
  const [smsMessage, setSmsMessage] = useState('您好，验证码为 892015，请妥善保管。');

  // Tel
  const [telNumber, setTelNumber] = useState('400-888-9999');

  // Geo
  const [geoLat, setGeoLat] = useState('39.9042');
  const [geoLng, setGeoLng] = useState('116.4074');

  // Style Customization
  const [size, setSize] = useState(260);
  const [errorLevel, setErrorLevel] = useState<'L' | 'M' | 'Q' | 'H'>('M');
  const [fgColor, setFgColor] = useState('#0f172a');
  const [bgColor, setBgColor] = useState('#ffffff');
  const [margin, setMargin] = useState(2);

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

  // Render Single QR Code
  useEffect(() => {
    if (tabMode !== 'single' || !canvasRef.current || !singlePayload) return;

    QRCode.toCanvas(
      canvasRef.current,
      singlePayload,
      {
        width: size,
        margin,
        color: {
          dark: fgColor,
          light: bgColor,
        },
        errorCorrectionLevel: errorLevel,
      },
      (err) => {
        if (err) console.error(err);
      }
    );
  }, [tabMode, singlePayload, size, errorLevel, fgColor, bgColor, margin]);

  // Generate Batch QR Codes
  const handleGenerateBatch = async () => {
    const lines = batchInput
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    if (lines.length === 0) {
      showToast('请输入至少一行内容以生成批量二维码', 'error');
      return;
    }

    setIsGeneratingBatch(true);
    try {
      const items: BatchItem[] = [];
      for (let i = 0; i < lines.length; i++) {
        const text = lines[i];
        const dataUrl = await QRCode.toDataURL(text, {
          width: 220,
          margin,
          color: { dark: fgColor, light: bgColor },
          errorCorrectionLevel: errorLevel,
        });
        items.push({ id: `item-${i + 1}`, text, dataUrl });
      }
      setBatchItems(items);
      showToast(`成功批量生成 ${items.length} 个二维码`, 'success');
    } catch (e: any) {
      showToast('生成批量二维码失败: ' + e.message, 'error');
    } finally {
      setIsGeneratingBatch(false);
    }
  };

  const handleDownloadSingle = (format: 'png' | 'svg') => {
    if (!canvasRef.current) return;
    if (format === 'png') {
      const url = canvasRef.current.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `qrcode-${Date.now()}.png`;
      a.click();
      showToast('已下载 PNG 格式二维码');
    } else {
      QRCode.toString(
        singlePayload,
        {
          type: 'svg',
          width: size,
          margin,
          color: { dark: fgColor, light: bgColor },
          errorCorrectionLevel: errorLevel,
        },
        (err, string) => {
          if (err) return;
          const blob = new Blob([string], { type: 'image/svg+xml;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `qrcode-${Date.now()}.svg`;
          a.click();
          URL.revokeObjectURL(url);
          showToast('已下载 SVG 矢量格式二维码');
        }
      );
    }
  };

  const handleCopySingleImage = async () => {
    if (!canvasRef.current) return;
    try {
      canvasRef.current.toBlob(async (blob) => {
        if (!blob) return;
        await navigator.clipboard.write([
          new ClipboardItem({ 'image/png': blob }),
        ]);
        showToast('二维码图片已成功复制到剪贴板！', 'success');
      });
    } catch {
      showToast('复制图片失败，请直接使用下载功能', 'error');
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
    showToast(`正在批量下载 ${batchItems.length} 个二维码...`);
  };

  // Decode QR from File
  const processDecodeFile = async (file: File) => {
    if (!file.type.startsWith('image/') && !/\.(png|jpe?g|webp|gif|bmp|svg)$/i.test(file.name)) {
      setDecodeError('请上传有效的图片文件（支持 PNG、JPG、WebP、SVG、GIF、BMP）');
      showToast('不支持的文件格式，请上传图片文件', 'error');
      return;
    }

    setIsDecoding(true);
    setDecodeError(null);
    try {
      const dataUrl = await fileToDataUrl(file);
      const result = await decodeQrFromImageSource(dataUrl, file.name || 'pasted-image.png', file.size);
      setDecodeResult(result);
      setDecodeHistory((prev) => [
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          time: new Date().toLocaleTimeString('zh-CN', { hour12: false }),
          result,
        },
        ...prev.slice(0, 7),
      ]);
      showToast(`识别成功（${result.parsed.kindLabel}）`, 'success');
    } catch (err: any) {
      setDecodeResult(null);
      const msg = err?.message || '未能识别出二维码内容';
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
  }, [tabMode]);

  const handlePasteFromClipboardButton = async () => {
    if (!navigator.clipboard || !navigator.clipboard.read) {
      showToast('当前浏览器不支持按钮读取图片剪贴板，请直接按 Ctrl+V / Cmd+V 粘贴图片', 'info');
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
      showToast('剪贴板中暂无图片，请先截图或复制二维码图片', 'warning');
    } catch {
      showToast('无法直接访问剪贴板，请按 Ctrl+V / Cmd+V 粘贴图片', 'info');
    }
  };

  const handleDecodeCurrentGenerated = async () => {
    if (!singlePayload) {
      showToast('当前生成器内容为空', 'warning');
      return;
    }
    setIsDecoding(true);
    setDecodeError(null);
    try {
      const dataUrl = await QRCode.toDataURL(singlePayload, {
        width: size,
        margin,
        color: { dark: fgColor, light: bgColor },
        errorCorrectionLevel: errorLevel,
      });
      const result = await decodeQrFromImageSource(dataUrl, 'generated-qrcode.png', dataUrl.length);
      setDecodeResult(result);
      setDecodeHistory((prev) => [
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          time: new Date().toLocaleTimeString('zh-CN', { hour12: false }),
          result,
        },
        ...prev.slice(0, 7),
      ]);
      showToast('已成功解析当前生成的二维码', 'success');
    } catch (err: any) {
      setDecodeError(err?.message || '解析失败');
      showToast('解析当前二维码失败，请调高前景色与背景色对比度', 'error');
    } finally {
      setIsDecoding(false);
    }
  };

  const handleCopyDecodedText = async (text: string, key = 'raw') => {
    const ok = await copyTextToClipboard(text);
    if (!ok) return;
    setCopiedKey(key);
    showToast('已复制到剪贴板', 'success');
    setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 1800);
  };

  const handleImportToGenerator = (result: QrDecodeResult) => {
    const { parsed, rawText } = result;
    if (parsed.kind === 'url') {
      setQrType('url');
      setUrlInput(parsed.safeUrl || rawText);
    } else if (parsed.kind === 'wifi' && parsed.fields) {
      setQrType('wifi');
      const ssidField = parsed.fields.find((f) => f.label.includes('SSID'));
      const passField = parsed.fields.find((f) => f.label.includes('密码'));
      const secField = parsed.fields.find((f) => f.label.includes('加密方式'));
      if (ssidField && ssidField.value !== '(未命名)') setWifiSsid(ssidField.value);
      if (passField && passField.value !== '(无密码)') setWifiPassword(passField.value);
      if (secField) {
        if (secField.value.includes('WEP')) setWifiSecurity('WEP');
        else if (secField.value.includes('无密码')) setWifiSecurity('nopass');
        else setWifiSecurity('WPA');
      }
    } else {
      setQrType('text');
      setTextInput(rawText);
    }
    setTabMode('single');
    showToast('已导入解析内容至单张生成器，可随时修改或重新导出', 'success');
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
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            <button
              onClick={() => setTabMode('single')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-[transform,background-color,border-color,color,box-shadow,opacity] cursor-pointer ${
                tabMode === 'single'
                  ? 'text-white shadow-md'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
              style={tabMode === 'single' ? { backgroundColor: 'var(--primary)' } : undefined}
            >
              <QrIcon className="w-3.5 h-3.5 shrink-0" />
              <span className="whitespace-nowrap shrink-0">单张生成</span>
            </button>
            <button
              onClick={() => {
                setTabMode('batch');
                if (batchItems.length === 0) handleGenerateBatch();
              }}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-[transform,background-color,border-color,color,box-shadow,opacity] cursor-pointer ${
                tabMode === 'batch'
                  ? 'text-white shadow-md'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
              style={tabMode === 'batch' ? { backgroundColor: 'var(--primary)' } : undefined}
            >
              <Layers className="w-3.5 h-3.5 shrink-0" />
              <span className="whitespace-nowrap shrink-0">批量矩阵生成</span>
            </button>
            <button
              onClick={() => setTabMode('decode')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-[transform,background-color,border-color,color,box-shadow,opacity] cursor-pointer ${
                tabMode === 'decode'
                  ? 'text-white shadow-md'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
              style={tabMode === 'decode' ? { backgroundColor: 'var(--primary)' } : undefined}
            >
              <ScanLine className="w-3.5 h-3.5 shrink-0" />
              <span className="whitespace-nowrap shrink-0">上传解析识别</span>
            </button>
          </div>

          {tabMode === 'decode' ? (
            <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
              <span className="hidden sm:inline">支持 PNG / JPG / WebP / SVG，支持直接 Ctrl+V 粘贴截图识别</span>
            </div>
          ) : (
            /* Quick Color Palette Themes */
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <span>色彩主题:</span>
              {[
                { fg: '#0f172a', bg: '#ffffff', name: '经典黑白' },
                { fg: '#0284c7', bg: '#f0f9ff', name: '极客蓝' },
                { fg: '#059669', bg: '#ecfdf5', name: '翡翠绿' },
                { fg: '#d97706', bg: '#fffbeb', name: '琥珀金' },
                { fg: '#e11d48', bg: '#fff1f2', name: '赤焰红' },
                { fg: '#7c3aed', bg: '#faf5ff', name: '霓虹紫' },
              ].map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setFgColor(p.fg);
                    setBgColor(p.bg);
                  }}
                  title={p.name}
                  className="w-5 h-5 rounded-full border border-slate-300 dark:border-slate-700 flex items-center justify-center overflow-hidden transition-transform hover:scale-110 cursor-pointer"
                  style={{ background: p.bg }}
                >
                  <div className="w-2.5 h-2.5 rounded-full" style={{ background: p.fg }} />
                </button>
              ))}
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
                  二维码协议与应用场景
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'url', label: '网址链接', icon: Globe },
                    { id: 'text', label: '纯文本', icon: AlignLeft },
                    { id: 'wifi', label: 'Wi-Fi 配网', icon: Wifi },
                    { id: 'vcard', label: '电子名片', icon: Contact },
                    { id: 'email', label: '发送邮件', icon: Mail },
                    { id: 'sms', label: '短信发送', icon: MessageSquare },
                    { id: 'tel', label: '电话直拨', icon: Phone },
                    { id: 'geo', label: '地理定位', icon: MapPin },
                  ].map((t) => {
                    const Icon = t.icon;
                    const active = qrType === t.id;
                    return (
                      <button
                        key={t.id}
                        onClick={() => setQrType(t.id as QrType)}
                        className={`flex flex-col items-center justify-center p-2.5 rounded-xl border text-xs gap-1.5 transition-[transform,background-color,border-color,color,box-shadow,opacity] ${
                          active
                            ? 'bg-cyan-500/10 border-cyan-500 text-cyan-600 dark:text-cyan-400 font-semibold shadow-xs'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="whitespace-nowrap shrink-0">{t.label}</span>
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
                      URL 网址 (自动添加协议头)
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
                      文本内容 (支持多行)
                    </label>
                    <textarea
                      rows={4}
                      value={textInput}
                      onChange={(e) => setTextInput(e.target.value)}
                      placeholder="输入任意要编码的内容..."
                      className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)] resize-none font-mono"
                    />
                  </div>
                )}

                {qrType === 'wifi' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        无线网络名称 (SSID)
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
                        Wi-Fi 密码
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
                        加密类型
                      </label>
                      <select
                        value={wifiSecurity}
                        onChange={(e) => setWifiSecurity(e.target.value as any)}
                        className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                      >
                        <option value="WPA">WPA / WPA2 / WPA3</option>
                        <option value="WEP">WEP</option>
                        <option value="nopass">无密码 (开放网络)</option>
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
                        隐藏网络 (SSID)
                      </label>
                    </div>
                  </div>
                )}

                {qrType === 'vcard' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        姓名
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
                        手机号码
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
                        电子邮箱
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
                        公司机构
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
                        职务职称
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
                        个人主页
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
                        收件人邮箱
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
                        邮件主题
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
                        预设正文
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
                        接收号码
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
                        短信文本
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
                      电话号码 (扫码可一键呼出)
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
                        纬度 (Latitude)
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
                        经度 (Longitude)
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

              {/* QR Options Card */}
              <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 mb-1">尺寸 (px)</label>
                  <input
                    type="range"
                    min="160"
                    max="480"
                    step="20"
                    value={size}
                    onChange={(e) => setSize(Number(e.target.value))}
                    className="w-full cursor-pointer"
                  />
                  <span className="font-mono text-slate-500">{size}px</span>
                </div>

                <div>
                  <label className="block text-slate-600 dark:text-slate-400 mb-1">
                    容错率 (ECC)
                  </label>
                  <select
                    value={errorLevel}
                    onChange={(e) => setErrorLevel(e.target.value as any)}
                    className="w-full p-1.5 rounded bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                  >
                    <option value="L">L (7% 修复)</option>
                    <option value="M">M (15% 修复)</option>
                    <option value="Q">Q (25% 修复)</option>
                    <option value="H">H (30% 修复)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-600 dark:text-slate-400 mb-1">前景色</label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={fgColor}
                      onChange={(e) => setFgColor(e.target.value)}
                      className="w-6 h-6 rounded cursor-pointer border-0"
                    />
                    <input
                      type="text"
                      value={fgColor}
                      onChange={(e) => setFgColor(e.target.value)}
                      className="w-16 px-1.5 py-0.5 rounded bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-[10px]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-600 dark:text-slate-400 mb-1">背景色</label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={bgColor}
                      onChange={(e) => setBgColor(e.target.value)}
                      className="w-6 h-6 rounded cursor-pointer border-0"
                    />
                    <input
                      type="text"
                      value={bgColor}
                      onChange={(e) => setBgColor(e.target.value)}
                      className="w-16 px-1.5 py-0.5 rounded bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-[10px]"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Interactive Canvas Preview & Export */}
            <div className="lg:col-span-5 flex flex-col items-center justify-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm gap-5">
              <div className="text-center">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  高清实时渲染
                </span>
              </div>

              {/* QR Canvas Display */}
              <div
                className="p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-md transition-[transform,background-color,border-color,color,box-shadow,opacity] flex items-center justify-center"
                style={{ backgroundColor: bgColor }}
              >
                <canvas ref={canvasRef} className="rounded-lg max-w-full h-auto" />
              </div>

              {/* Payload Summary preview */}
              <div className="w-full bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl border border-slate-200 dark:border-slate-700/60 text-xs">
                <div className="text-slate-400 text-[10px] mb-1">实际编码字符串:</div>
                <div className="font-mono text-slate-700 dark:text-slate-300 break-all line-clamp-2 select-all">
                  {singlePayload}
                </div>
              </div>

              {/* Export Buttons */}
              <div className="flex flex-wrap items-center justify-center gap-2.5 w-full">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => handleDownloadSingle('png')}
                  leftIcon={<Download className="w-4 h-4" />}
                >
                  下载 PNG
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => handleDownloadSingle('svg')}
                  leftIcon={<Download className="w-4 h-4" />}
                >
                  导出 SVG 矢量
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleCopySingleImage}
                  leftIcon={<Copy className="w-4 h-4" />}
                >
                  复制图片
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
                    批量二维码输入 (每行一条数据)
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    支持直接粘贴多行 URL、商品编码、Wi-Fi 或纯文本
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="xs"
                    onClick={() => setBatchInput('')}
                    leftIcon={<Trash2 className="w-3.5 h-3.5" />}
                  >
                    清空输入
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={handleGenerateBatch}
                    disabled={isGeneratingBatch}
                    leftIcon={<Sparkles className="w-4 h-4" />}
                  >
                    {isGeneratingBatch ? '正在批量生成...' : '立即批量生成'}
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
                      生成结果 ({batchItems.length} 个二维码)
                    </span>
                  </div>

                  <Button
                    variant="primary"
                    size="sm"
                    onClick={handleDownloadBatchAll}
                    leftIcon={<Download className="w-4 h-4" />}
                  >
                    全部导出下载 ({batchItems.length})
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
                              showToast(`已下载 #${idx + 1} 二维码`);
                            }
                          }}
                          className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-1"
                          title="下载单张"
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
                      上传或拖拽二维码图片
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
                      清除图片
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
                      <span className="text-xs font-semibold">正在进行多尺度解码分析...</span>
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
                        点击或拖拽新图片即可重新识别
                      </span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center text-center gap-2.5 max-w-xs">
                      <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 text-cyan-500 flex items-center justify-center border border-cyan-500/20">
                        <Upload className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                          点击选择、拖拽图片到此处，或直接 Ctrl+V 粘贴
                        </p>
                        <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                          支持自动识别网址 URL、纯文本、Wi-Fi 配网、vCard 电子名片、JSON 等格式，无白边截图或高反差反色二维码亦可识别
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
                    上传图片
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={handlePasteFromClipboardButton}
                    leftIcon={<ClipboardPaste className="w-3.5 h-3.5 text-cyan-500" />}
                  >
                    粘贴剪贴板图片
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleDecodeCurrentGenerated}
                    leftIcon={<Sparkles className="w-3.5 h-3.5 text-emerald-500" />}
                  >
                    测试当前生成码
                  </Button>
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
                      未识别到有效二维码
                    </h3>
                    <p className="text-xs text-rose-600 dark:text-rose-400 mt-1 max-w-md">
                      {decodeError}
                    </p>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/60 rounded-xl p-3 text-left max-w-md w-full space-y-1">
                    <div className="font-semibold text-slate-700 dark:text-slate-300">排查建议：</div>
                    <div>1. 确保二维码三个定位角（回字形方块）完整且无严重裁剪缺失；</div>
                    <div>2. 尽量避免强反光、过度模糊或过于倾斜的拍摄角度；</div>
                    <div>3. 若图中包含多个二维码，建议裁剪单个二维码后再上传识别。</div>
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
                        二维码解析成功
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
                        {copiedKey === 'raw' ? '已复制' : '复制结果'}
                      </Button>
                      <Button
                        variant="secondary"
                        size="xs"
                        onClick={() => handleImportToGenerator(decodeResult)}
                        leftIcon={<ArrowRightLeft className="w-3.5 h-3.5 text-cyan-500" />}
                      >
                        导入生成器编辑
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
                            检测到可访问网址 (URL)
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
                        <span>打开链接</span>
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
                              title={`复制${field.label}`}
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
                        <span>格式化 JSON 预览</span>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyDecodedText(decodeResult.parsed.formattedJson!, 'json')
                          }
                          className="text-[11px] text-cyan-600 dark:text-cyan-400 hover:underline cursor-pointer"
                        >
                          {copiedKey === 'json' ? '已复制 JSON' : '复制格式化 JSON'}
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
                        原始解析文本
                      </span>
                      <span className="font-mono text-[11px]">
                        {decodeResult.rawText.length} 字符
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
                      等待上传二维码图片
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      所有解析均在本地浏览器纯前端完成，图片不会上传至任何服务器，安全可靠。上传后将自动提取并识别 URL 链接、纯文本、Wi-Fi、电子名片等结构化内容。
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
                      本次解析记录 ({decodeHistory.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => setDecodeHistory([])}
                      className="text-[11px] text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 cursor-pointer"
                    >
                      清空记录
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
                          title="复制文本"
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
