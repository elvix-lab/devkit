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
} from 'lucide-react';
import { Button } from '../../components/ui/button';

const toolMeta =
  TOOLS_LIST.find((t) => t.id === 'qrcode-tool' || t.id === 'qrcode-generator') || {
    id: 'qrcode-tool',
    categoryId: 'graphics',
    name: '二维码生成与解析识别',
    nameEn: 'QR Code Generator & Reader',
    description: '生成高清二维码，支持自定义前景色、背景色、边距与容错级别，支持多种协议与批量生成',
    keywords: ['qrcode', 'qr', 'barcode', 'generate', '二维码', '批量'],
    icon: QrIcon,
    sampleInput: 'https://github.com',
  };

type QrType = 'url' | 'text' | 'wifi' | 'vcard' | 'email' | 'sms' | 'tel' | 'geo';

interface BatchItem {
  id: string;
  text: string;
  dataUrl?: string;
}

export const QrTool: React.FC = () => {
  const { showToast } = useApp();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Tab mode: Single vs Batch
  const [tabMode, setTabMode] = useState<'single' | 'batch'>('single');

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

  return (
    <ToolLayout tool={toolMeta}>
      <div className="flex flex-col gap-4 w-full">
        {/* Top Mode Selector Tabs */}
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3 flex-wrap gap-3">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            <button
              onClick={() => setTabMode('single')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-all ${
                tabMode === 'single'
                  ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/20'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <QrIcon className="w-3.5 h-3.5 shrink-0" />
              <span className="whitespace-nowrap shrink-0">单张生成</span>
            </button>
            <button
              onClick={() => {
                setTabMode('batch');
                if (batchItems.length === 0) handleGenerateBatch();
              }}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-all ${
                tabMode === 'batch'
                  ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/20'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <Layers className="w-3.5 h-3.5 shrink-0" />
              <span className="whitespace-nowrap shrink-0">批量矩阵生成</span>
            </button>
          </div>

          {/* Quick Color Palette Themes */}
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
                className="w-5 h-5 rounded-full border border-slate-300 dark:border-slate-700 flex items-center justify-center overflow-hidden transition-transform hover:scale-110"
                style={{ background: p.bg }}
              >
                <div className="w-2.5 h-2.5 rounded-full" style={{ background: p.fg }} />
              </button>
            ))}
          </div>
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
                        className={`flex flex-col items-center justify-center p-2.5 rounded-xl border text-xs gap-1.5 transition-all ${
                          active
                            ? 'bg-emerald-500/10 border-emerald-500 text-emerald-600 dark:text-emerald-400 font-semibold shadow-xs'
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
                      className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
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
                      className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none font-mono"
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
                        className="rounded text-emerald-500 focus:ring-emerald-500"
                      />
                      <label
                        htmlFor="wifi-hidden"
                        className="text-xs text-slate-600 dark:text-slate-400 cursor-pointer"
                      >
                        隐藏网络 (Hidden SSID)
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
                    className="w-full accent-emerald-500"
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
                className="p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-md transition-all flex items-center justify-center"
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
        ) : (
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
                className="w-full p-3 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono leading-relaxed focus:outline-none focus:ring-2 focus:ring-emerald-500"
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
                      className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-3 shadow-sm flex flex-col items-center gap-2 group hover:border-emerald-500/50 transition-all"
                    >
                      <div className="w-full flex items-center justify-between text-[11px] text-slate-400">
                        <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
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
        )}
      </div>
    </ToolLayout>
  );
};
