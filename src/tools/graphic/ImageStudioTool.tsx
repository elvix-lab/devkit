import React, { useState, useRef, useEffect, useMemo } from 'react';
import { ToolLayout } from '../../components/common/ToolLayout';
import { TOOLS_LIST } from '../registry';
import { useApp } from '../../context/AppContext';
import { copyTextToClipboard } from '../../utils/clipboard';
import {
  Upload,
  Download,
  Image as ImageIcon,
  RotateCw,
  RotateCcw,
  FlipHorizontal,
  FlipVertical,
  Sliders,
  Maximize2,
  Minimize2,
  Copy,
  RefreshCw,
  Sparkles,
  Zap,
  Check,
  Crop,
  Layers,
  ArrowRight,
  Globe,
  Monitor,
  Code,
  CheckCircle2,
  Info,
  ExternalLink,
} from 'lucide-react';
import {
  getIcoSizePresets,
  createIcoBlob,
  createSvgContainerBlob,
  isAvifSupported,
  IcoSizeOption,
} from './imageConverterUtils';

const toolMeta = TOOLS_LIST.find((t) => t.id === 'image-studio')!;

export type OutputFormat =
  | 'image/x-icon'
  | 'image/webp'
  | 'image/jpeg'
  | 'image/png'
  | 'image/avif'
  | 'image/bmp'
  | 'image/svg+xml'
  | 'text/base64';

export const ImageStudioTool: React.FC = () => {
  const { showToast, tr, locale } = useApp();
  const icoSizePresets = useMemo(() => getIcoSizePresets(locale), [locale]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Active Tool Module Tab
  const [activeModule, setActiveModule] = useState<'convert' | 'compress' | 'edit'>('convert');

  // Source Image State
  const [srcImage, setSrcImage] = useState<HTMLImageElement | null>(null);
  const [fileName, setFileName] = useState<string>('sample-devkit.png');
  const [originalSize, setOriginalSize] = useState<number>(0);
  const [originalWidth, setOriginalWidth] = useState<number>(0);
  const [originalHeight, setOriginalHeight] = useState<number>(0);

  // Result Image State
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [resultUrl, setResultUrl] = useState<string>('');
  const [resultWidth, setResultWidth] = useState<number>(0);
  const [resultHeight, setResultHeight] = useState<number>(0);
  const [isProcessing, setIsProcessing] = useState(false);

  // Conversion & Compression Settings
  const [outputFormat, setOutputFormat] = useState<OutputFormat>('image/x-icon');
  const [quality, setQuality] = useState<number>(85); // 1 - 100
  const [scalePercent, setScalePercent] = useState<number>(100);
  const [customWidth, setCustomWidth] = useState<number>(0);
  const [customHeight, setCustomHeight] = useState<number>(0);
  const [lockAspect, setLockAspect] = useState<boolean>(true);

  // ICO Specific Settings
  const [icoPresetId, setIcoPresetId] = useState<string>('multi-full');
  const [icoPreviews, setIcoPreviews] = useState<{ size: number; url: string }[]>([]);
  const [previewTabTitle, setPreviewTabTitle] = useState<string>('My App - DevKit');

  // Code formats (SVG / Base64)
  const [svgContent, setSvgContent] = useState<string>('');
  const [base64Content, setBase64Content] = useState<string>('');

  // Editing Settings
  const [rotation, setRotation] = useState<number>(0); // 0, 90, 180, 270
  const [flipH, setFlipH] = useState<boolean>(false);
  const [flipV, setFlipV] = useState<boolean>(false);

  // Filter Adjustments
  const [brightness, setBrightness] = useState<number>(100); // 0 - 200
  const [contrast, setContrast] = useState<number>(100); // 0 - 200
  const [saturation, setSaturation] = useState<number>(100); // 0 - 200
  const [grayscale, setGrayscale] = useState<number>(0); // 0 - 100
  const [blur, setBlur] = useState<number>(0); // 0 - 20 px
  const [invert, setInvert] = useState<boolean>(false);

  // Generate Sample Image on mount
  useEffect(() => {
    loadSampleGraphic();
  }, []);

  const loadSampleGraphic = () => {
    // Generate an SVG-based developer canvas sample
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background gradient with rounded squircle
    const grad = ctx.createLinearGradient(0, 0, 512, 512);
    grad.addColorStop(0, '#0F172A');
    grad.addColorStop(0.5, '#1E293B');
    grad.addColorStop(1, '#064E3B');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(0, 0, 512, 512, 110);
    ctx.fill();

    // Subtle grid lines
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.15)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 512; i += 32) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 512);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(512, i);
      ctx.stroke();
    }

    // Modern glowing orb
    const radial = ctx.createRadialGradient(256, 256, 30, 256, 256, 200);
    radial.addColorStop(0, 'rgba(16, 185, 129, 0.5)');
    radial.addColorStop(1, 'rgba(16, 185, 129, 0)');
    ctx.fillStyle = radial;
    ctx.beginPath();
    ctx.arc(256, 256, 200, 0, Math.PI * 2);
    ctx.fill();

    // DevKit Logo Badge
    ctx.fillStyle = '#10B981';
    ctx.beginPath();
    ctx.roundRect(160, 160, 192, 192, 48);
    ctx.fill();

    // Vector code brackets
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // <
    ctx.beginPath();
    ctx.moveTo(226, 216);
    ctx.lineTo(196, 256);
    ctx.lineTo(226, 296);
    ctx.stroke();

    // /
    ctx.beginPath();
    ctx.moveTo(270, 208);
    ctx.lineTo(242, 304);
    ctx.stroke();

    // >
    ctx.beginPath();
    ctx.moveTo(286, 216);
    ctx.lineTo(316, 256);
    ctx.lineTo(286, 296);
    ctx.stroke();

    // Text caption
    ctx.fillStyle = '#F8FAFC';
    ctx.font = 'bold 36px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('DevKit', 256, 400);

    ctx.fillStyle = '#6EE7B7';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('ICON & IMAGE STUDIO', 256, 430);

    canvas.toBlob((blob) => {
      if (blob) {
        const file = new File([blob], 'devkit-logo.png', { type: 'image/png' });
        loadFromFile(file);
      }
    }, 'image/png');
  };

  const handleFileSelect = (file: File) => {
    if (!file.type.startsWith('image/') && !file.name.endsWith('.ico')) {
      showToast(tr('Please select a valid image file', '请选择有效的图片文件 (PNG, JPG, WebP, ICO, BMP, SVG 等)', '有効な画像ファイルを選択してください'), 'error');
      return;
    }
    loadFromFile(file);
  };

  const loadFromFile = (file: File) => {
    setFileName(file.name);
    setOriginalSize(file.size);

    const img = new Image();
    const url = URL.createObjectURL(file);
    img.src = url;
    img.onload = () => {
      setSrcImage(img);
      setOriginalWidth(img.width);
      setOriginalHeight(img.height);
      setCustomWidth(img.width);
      setCustomHeight(img.height);
      setScalePercent(100);
      showToast(tr(`Loaded image: ${file.name}`, `已成功载入图片: ${file.name}`, `画像を読み込みました: ${file.name}`));
    };
  };

  // Re-process image whenever any parameter changes
  useEffect(() => {
    if (!srcImage) return;
    renderProcessedImage();
  }, [
    srcImage,
    outputFormat,
    icoPresetId,
    quality,
    scalePercent,
    customWidth,
    customHeight,
    rotation,
    flipH,
    flipV,
    brightness,
    contrast,
    saturation,
    grayscale,
    blur,
    invert,
  ]);

  const renderProcessedImage = async () => {
    if (!srcImage) return;
    setIsProcessing(true);

    try {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        setIsProcessing(false);
        return;
      }

      // Determine target dimensions
      let targetW = customWidth || Math.round((srcImage.width * scalePercent) / 100);
      let targetH = customHeight || Math.round((srcImage.height * scalePercent) / 100);

      targetW = Math.max(1, targetW);
      targetH = Math.max(1, targetH);

      // Swap canvas dimensions if rotated 90 or 270 deg
      const isSideways = rotation === 90 || rotation === 270;
      canvas.width = isSideways ? targetH : targetW;
      canvas.height = isSideways ? targetW : targetH;

      // Apply CSS-like Filters
      const filterParts: string[] = [];
      if (brightness !== 100) filterParts.push(`brightness(${brightness}%)`);
      if (contrast !== 100) filterParts.push(`contrast(${contrast}%)`);
      if (saturation !== 100) filterParts.push(`saturate(${saturation}%)`);
      if (grayscale > 0) filterParts.push(`grayscale(${grayscale}%)`);
      if (blur > 0) filterParts.push(`blur(${blur}px)`);
      if (invert) filterParts.push('invert(100%)');

      ctx.filter = filterParts.length > 0 ? filterParts.join(' ') : 'none';

      // Transformations (Rotation & Flips)
      ctx.save();
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
      ctx.drawImage(srcImage, -targetW / 2, -targetH / 2, targetW, targetH);
      ctx.restore();

      // Output Handling according to chosen format
      if (outputFormat === 'image/x-icon') {
        const preset = icoSizePresets.find((p) => p.id === icoPresetId) || icoSizePresets[0];
        const { blob, previews } = await createIcoBlob(canvas, preset.sizes, {
          width: canvas.width,
          height: canvas.height,
        });

        // Revoke old previews
        icoPreviews.forEach((p) => URL.revokeObjectURL(p.url));
        setIcoPreviews(previews);

        setResultBlob(blob);
        if (resultUrl) URL.revokeObjectURL(resultUrl);
        const mainPreview = previews[0]?.url || URL.createObjectURL(blob);
        setResultUrl(mainPreview);
        setResultWidth(canvas.width);
        setResultHeight(canvas.height);
      } else if (outputFormat === 'image/svg+xml') {
        const blob = createSvgContainerBlob(canvas);
        const text = await blob.text();
        setSvgContent(text);
        setResultBlob(blob);
        if (resultUrl) URL.revokeObjectURL(resultUrl);
        setResultUrl(URL.createObjectURL(blob));
        setResultWidth(canvas.width);
        setResultHeight(canvas.height);
      } else if (outputFormat === 'text/base64') {
        const dataUrl = canvas.toDataURL('image/png');
        setBase64Content(dataUrl);
        const res = await fetch(dataUrl);
        const blob = await res.blob();
        setResultBlob(blob);
        if (resultUrl) URL.revokeObjectURL(resultUrl);
        setResultUrl(dataUrl);
        setResultWidth(canvas.width);
        setResultHeight(canvas.height);
      } else if (outputFormat === 'image/avif') {
        const supported = isAvifSupported();
        const targetMime = supported ? 'image/avif' : 'image/webp';
        if (!supported) {
          showToast(tr('AVIF encoder unavailable; exporting WebP instead', '当前浏览器暂未开启 AVIF 编码器，已自动为您采用高质量 WebP 导出', 'AVIF 非対応のため WebP で書き出します'), 'info');
        }
        canvas.toBlob(
          (blob) => {
            if (blob) {
              setResultBlob(blob);
              if (resultUrl) URL.revokeObjectURL(resultUrl);
              setResultUrl(URL.createObjectURL(blob));
              setResultWidth(canvas.width);
              setResultHeight(canvas.height);
            }
          },
          targetMime,
          quality / 100
        );
      } else {
        // webp, jpeg, png, bmp
        canvas.toBlob(
          (blob) => {
            if (blob) {
              setResultBlob(blob);
              if (resultUrl) URL.revokeObjectURL(resultUrl);
              setResultUrl(URL.createObjectURL(blob));
              setResultWidth(canvas.width);
              setResultHeight(canvas.height);
            }
          },
          outputFormat,
          quality / 100
        );
      }
    } catch (err) {
      console.error(err);
      showToast(tr('Failed to process image', '图片渲染处理失败，请检查参数', '画像処理に失敗しました'), 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleWidthChange = (w: number) => {
    setCustomWidth(w);
    if (lockAspect && originalWidth > 0) {
      const ratio = originalHeight / originalWidth;
      setCustomHeight(Math.round(w * ratio));
    }
  };

  const handleHeightChange = (h: number) => {
    setCustomHeight(h);
    if (lockAspect && originalHeight > 0) {
      const ratio = originalWidth / originalHeight;
      setCustomWidth(Math.round(h * ratio));
    }
  };

  const resetAllEdits = () => {
    setRotation(0);
    setFlipH(false);
    setFlipV(false);
    setBrightness(100);
    setContrast(100);
    setSaturation(100);
    setGrayscale(0);
    setBlur(0);
    setInvert(false);
    setQuality(85);
    setScalePercent(100);
    if (srcImage) {
      setCustomWidth(srcImage.width);
      setCustomHeight(srcImage.height);
    }
    showToast(tr('Reset all parameters', '已重置所有参数至初始状态', 'すべてのパラメータをリセットしました'));
  };

  const handleDownload = () => {
    if (!resultBlob) return;
    const baseName = fileName.replace(/\.[^/.]+$/, '');
    let ext = 'webp';
    let targetFileName = `${baseName}-processed`;

    switch (outputFormat) {
      case 'image/x-icon':
        ext = 'ico';
        targetFileName = 'favicon';
        break;
      case 'image/jpeg':
        ext = 'jpg';
        break;
      case 'image/png':
        ext = 'png';
        break;
      case 'image/bmp':
        ext = 'bmp';
        break;
      case 'image/svg+xml':
        ext = 'svg';
        break;
      case 'image/avif':
        ext = isAvifSupported() ? 'avif' : 'webp';
        break;
      case 'text/base64':
        ext = 'txt';
        targetFileName = `${baseName}-base64`;
        break;
      case 'image/webp':
      default:
        ext = 'webp';
        break;
    }

    const a = document.createElement('a');
    a.href = resultUrl;
    a.download = `${targetFileName}.${ext}`;
    a.click();
    showToast(tr(`Downloaded ${ext.toUpperCase()} (${targetFileName}.${ext})`, `已成功下载 ${ext.toUpperCase()} 文件 (${targetFileName}.${ext})`, `${ext.toUpperCase()} を保存しました (${targetFileName}.${ext})`));
  };

  const handleCopy = async () => {
    if (!resultBlob) return;
    try {
      if (outputFormat === 'text/base64') {
        const ok = await copyTextToClipboard(base64Content);
        showToast(ok ? tr('Copied Base64 DataURI', '已成功复制完整 Base64 DataURI 代码', 'Base64 DataURI をコピーしました') : tr('Copy failed', '复制失败，请检查剪贴板权限', 'コピーに失敗しました'), ok ? 'success' : 'error');
        return;
      }
      if (outputFormat === 'image/svg+xml') {
        const ok = await copyTextToClipboard(svgContent);
        showToast(ok ? tr('Copied SVG code', '已成功复制完整 SVG 代码', 'SVG コードをコピーしました') : tr('Copy failed', '复制失败，请检查剪贴板权限', 'コピーに失敗しました'), ok ? 'success' : 'error');
        return;
      }

      // Clipboard for images
      if (outputFormat === 'image/png') {
        await navigator.clipboard.write([
          new ClipboardItem({ 'image/png': resultBlob }),
        ]);
        showToast(tr('Image copied to clipboard', '已成功复制图片到剪贴板', '画像をクリップボードにコピーしました'));
      } else {
        // Quick canvas snapshot to PNG for clipboard
        const img = new Image();
        img.src = resultUrl;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0);
            canvas.toBlob(async (b) => {
              if (b) {
                await navigator.clipboard.write([
                  new ClipboardItem({ 'image/png': b }),
                ]);
                showToast(tr('Image copied to clipboard', '已成功复制图片到剪贴板', '画像をクリップボードにコピーしました'));
              }
            }, 'image/png');
          }
        };
      }
    } catch {
      showToast(tr('Clipboard image copy unavailable; please download instead', '当前浏览器暂不支持直接写入剪贴板，请点击下载', 'クリップボードへの画像コピー非対応のため保存をご利用ください'), 'error');
    }
  };

  const formatSize = (bytes: number) => {
    if (bytes <= 0) return '0 B';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  const savedPercent =
    originalSize > 0 && resultBlob
      ? Math.round(((originalSize - resultBlob.size) / originalSize) * 100)
      : 0;

  return (
    <ToolLayout
      tool={toolMeta}
      onClear={() => {
        setSrcImage(null);
        setResultBlob(null);
        setResultUrl('');
        setOriginalSize(0);
        setIcoPreviews([]);
      }}
      onLoadSample={loadSampleGraphic}
      statusBar={
        <div className="flex items-center gap-4 flex-wrap text-xs">
          <span>{tr('Original', '原图', '元画像')}: {formatSize(originalSize)} ({originalWidth}×{originalHeight})</span>
          <span>{tr('Output', '处理后', '処理後')}: {formatSize(resultBlob?.size || 0)} ({resultWidth}×{resultHeight})</span>
          {outputFormat === 'image/x-icon' ? (
            <span className="text-amber-600 dark:text-amber-400 font-semibold flex items-center gap-1">
              <span>{tr(`ICO contains ${icoPreviews.length || 1} resolution(s)`, `ICO 图标包含 ${icoPreviews.length || 1} 种多分辨率`, `ICO に ${icoPreviews.length || 1} 種類の解像度を含みます`)}</span>
            </span>
          ) : savedPercent > 0 ? (
            <span className="text-emerald-600 dark:text-emerald-400 font-bold">
              {tr(`Size reduced: -${savedPercent}%`, `体积缩减: -${savedPercent}%`, `サイズ削減: -${savedPercent}%`)}
            </span>
          ) : savedPercent < 0 ? (
            <span className="text-slate-500 font-medium">{tr(`Size increased: +${Math.abs(savedPercent)}%`, `体积略增: +${Math.abs(savedPercent)}%`, `サイズ増加: +${Math.abs(savedPercent)}%`)}</span>
          ) : (
            <span>{tr('Size unchanged', '体积持平', 'サイズ変化なし')}</span>
          )}
          <span className="font-mono uppercase font-bold text-slate-700 dark:text-slate-300">
            {tr('Format', '格式', '形式')}: {outputFormat.replace('image/', '').replace('text/', '').replace('+xml', '')}
          </span>
        </div>
      }
    >
      <div className="flex flex-col h-full gap-4">
        {/* Hidden File Input */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
          accept="image/*,.ico"
          className="hidden"
        />

        {/* Top Controls & Module Switcher */}
        <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            {/* Functional Module Tabs */}
            <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs">
              <button
                onClick={() => setActiveModule('convert')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-[transform,background-color,border-color,color,box-shadow,opacity] ${
                  activeModule === 'convert'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs font-semibold'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <RefreshCw className="w-3.5 h-3.5 text-cyan-500" />
                <span>{tr('Convert (incl. ICO)', '格式转换 (含ICO)', '形式変換 (ICO対応)')}</span>
              </button>

              <button
                onClick={() => setActiveModule('compress')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-[transform,background-color,border-color,color,box-shadow,opacity] ${
                  activeModule === 'compress'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs font-semibold'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <Zap className="w-3.5 h-3.5 text-emerald-500" />
                <span>{tr('Quality & Resize', '质量与缩放', '品質とリサイズ')}</span>
              </button>

              <button
                onClick={() => setActiveModule('edit')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-[transform,background-color,border-color,color,box-shadow,opacity] ${
                  activeModule === 'edit'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs font-semibold'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <Sliders className="w-3.5 h-3.5 text-indigo-500" />
                <span>{tr('Filters & Transform', '滤镜调色与旋转', 'フィルターと回転')}</span>
              </button>
            </div>

            {/* Upload & Action Buttons */}
            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-xs font-medium transition-[transform,background-color,border-color,color,box-shadow,opacity] flex items-center gap-1.5 border border-slate-200/80 dark:border-slate-700"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{tr('Replace Image', '更换图片', '画像を変更')}</span>
              </button>

              <button
                onClick={resetAllEdits}
                title={tr('Reset all parameters', '重置所有参数', 'すべての設定をリセット')}
                className="px-2.5 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-300 rounded-lg text-xs transition-[transform,background-color,border-color,color,box-shadow,opacity]"
              >
                {tr('Reset', '重置', 'リセット')}
              </button>

              <button
                onClick={handleCopy}
                disabled={!resultBlob}
                className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 rounded-lg text-xs font-medium transition-[transform,background-color,border-color,color,box-shadow,opacity] flex items-center gap-1.5"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{outputFormat === 'text/base64' ? tr('Copy Base64', '复制Base64', 'Base64をコピー') : outputFormat === 'image/svg+xml' ? tr('Copy SVG Code', '复制SVG代码', 'SVGコードをコピー') : tr('Copy Image', '复制图片', '画像をコピー')}</span>
              </button>

              <button
                onClick={handleDownload}
                disabled={!resultBlob}
                style={{ backgroundColor: 'var(--primary)' }}
                className="px-3.5 py-1.5 hover:opacity-90 disabled:opacity-40 text-white rounded-lg text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-[transform,background-color,border-color,color,box-shadow,opacity] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{outputFormat === 'image/x-icon' ? tr('Download favicon.ico', '下载 favicon.ico', 'favicon.ico を保存') : tr('Download File', '下载处理后文件', 'ファイルを保存')}</span>
              </button>
            </div>
          </div>

          {/* Module 1: FORMAT SELECTION (Expanded with ICO, SVG, AVIF, Base64) */}
          {activeModule === 'convert' && (
            <div className="space-y-3 pt-1 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  {tr('Choose target output format (instant local conversion):', '选择目标输出格式 (纯客户端本地即时转换)：', '出力形式を選択（ローカルで即時変換）：')}
                </span>
                <span className="text-[11px] text-slate-500">
                  {tr('Local only · No server upload', '安全无后端上传 · 零网络泄露风险', 'ローカル処理・サーバー送信なし')}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  {
                    id: 'image/x-icon' as OutputFormat,
                    name: 'ICO (Windows / Favicon)',
                    tag: tr('Popular', '热门推荐', '人気'),
                    tagColor: 'bg-amber-500 text-white',
                    desc: tr('Essential favicon.ico and Windows desktop icon with multi-size bundling.', '网站必须的 favicon.ico 与 Windows 桌面图标，支持多尺寸打包', 'Web用 favicon.ico や Windows アイコン。複数サイズ統合に対応'),
                  },
                  {
                    id: 'image/webp' as OutputFormat,
                    name: tr('WebP (Modern Web)', 'WebP (现代网络格式)', 'WebP (モダンWeb)'),
                    tag: tr('High Ratio', '高压缩', '高圧縮'),
                    tagColor: 'bg-emerald-500 text-white',
                    desc: tr('30–80% smaller than PNG/JPG with alpha transparency support.', '体积比 PNG/JPG 小 30-80%，支持透明通道与现代浏览器高速加载', 'PNG/JPGより30〜80%軽量。透過対応で高速読み込み'),
                  },
                  {
                    id: 'image/png' as OutputFormat,
                    name: tr('PNG (Lossless Alpha)', 'PNG (无损透明)', 'PNG (可逆透過)'),
                    tag: tr('Fidelity', '高保真', '高画質'),
                    tagColor: 'bg-blue-500 text-white',
                    desc: tr('Lossless compression preserving 32-bit alpha for icons and logos.', '无损压缩，完美保留 Alpha 32位透明通道，适合图标、Logo与线条', '32bit透過を保持する可逆圧縮。ロゴやアイコンに最適'),
                  },
                  {
                    id: 'image/jpeg' as OutputFormat,
                    name: tr('JPEG / JPG (Photo)', 'JPEG / JPG (标准相片)', 'JPEG / JPG (写真)'),
                    tag: tr('Universal', '通用', '汎用'),
                    tagColor: 'bg-slate-600 text-white',
                    desc: tr('Standard photo format with adjustable quality for realistic imagery.', '最通用的相片格式，支持可调节压缩率，适合摄影作品与写实画面', '圧縮率を調整できる標準的な写真形式'),
                  },
                  {
                    id: 'image/avif' as OutputFormat,
                    name: tr('AVIF (Next-Gen)', 'AVIF (下一代超级压缩)', 'AVIF (次世代圧縮)'),
                    tag: tr('Pro', '极客', '高効率'),
                    tagColor: 'bg-purple-500 text-white',
                    desc: tr('20–30% smaller than WebP for ultra-fast modern web delivery.', '比 WebP 压缩率再高 20-30%，新一代 Web 标准，适合追求极致速度', 'WebPよりさらに20〜30%軽量な次世代Web標準形式'),
                  },
                  {
                    id: 'image/bmp' as OutputFormat,
                    name: tr('BMP (Windows Bitmap)', 'BMP (Windows 位图)', 'BMP (ビットマップ)'),
                    tag: tr('Raw', '无压缩', '非圧縮'),
                    tagColor: 'bg-slate-500 text-white',
                    desc: tr('Classic uncompressed bitmap for embedded or legacy systems.', '经典无损位图格式，适合工控机、嵌入式系统或历史遗留程序', '組み込み機器やレガシー環境向けの非圧縮形式'),
                  },
                  {
                    id: 'image/svg+xml' as OutputFormat,
                    name: tr('SVG (Vector Wrapper)', 'SVG (矢量包裹与代码)', 'SVG (ラッパーコード)'),
                    tag: tr('Vector', '矢量代码', 'ベクター'),
                    tagColor: 'bg-orange-500 text-white',
                    desc: tr('Generates a responsive SVG container ready to embed or download.', '生成自适应尺寸的 SVG 容器代码，可直接嵌入网页或保存为 .svg', '埋め込みや .svg 保存ができるレスポンシブ SVG コードを生成'),
                  },
                  {
                    id: 'text/base64' as OutputFormat,
                    name: tr('Base64 DataURI (Inline)', 'Base64 DataURI (内嵌)', 'Base64 DataURI (埋込)'),
                    tag: tr('Dev Ready', '前端必备', '開発向け'),
                    tagColor: 'bg-indigo-500 text-white',
                    desc: tr('Generates inline Data URI strings for direct use in CSS or HTML.', '生成无需外链直接写在 CSS / HTML 的 Data URI 字符串与代码标签', 'CSS / HTML に直接記述できる Data URI 文字列を生成'),
                  },
                ].map((fmt) => {
                  const active = outputFormat === fmt.id;
                  return (
                    <button
                      key={fmt.id}
                      onClick={() => setOutputFormat(fmt.id)}
                      className={`p-3 rounded-xl border text-left transition-[transform,background-color,border-color,color,box-shadow,opacity] relative overflow-hidden ${
                        active
                          ? 'bg-cyan-500/10 border-cyan-500 text-cyan-900 dark:text-cyan-200 shadow-xs ring-1 ring-cyan-500/30'
                          : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <div className="font-bold flex items-center justify-between">
                        <span className="flex items-center gap-1.5">
                          <span>{fmt.name}</span>
                        </span>
                        {active ? (
                          <Check className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
                        ) : (
                          <span className={`text-[10px] px-1.5 py-0.2 rounded font-normal ${fmt.tagColor}`}>
                            {fmt.tag}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                        {fmt.desc}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Special Options when ICO is chosen */}
              {outputFormat === 'image/x-icon' && (
                <div className="mt-3 p-3.5 bg-amber-500/5 dark:bg-amber-950/20 rounded-xl border border-amber-500/20 space-y-3">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-amber-500" />
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {tr('ICO icon size preset:', 'ICO 图标生成尺寸方案：', 'ICO サイズプリセット：')}
                      </span>
                    </div>
                    <span className="text-[11px] text-amber-600 dark:text-amber-400 font-medium">
                      {tr('Multi-size bundling recommended for crisp display on Windows & browsers', '推荐使用「多尺寸合一」打包，Windows 与各浏览器自适应高清显示', 'Windows とブラウザで鮮明に表示するため複数サイズ統合を推奨')}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
                    {icoSizePresets.map((preset) => {
                      const selected = icoPresetId === preset.id;
                      return (
                        <button
                          key={preset.id}
                          onClick={() => setIcoPresetId(preset.id)}
                          className={`p-2 rounded-lg border text-left text-xs transition-[transform,background-color,border-color,color,box-shadow,opacity] ${
                            selected
                              ? 'bg-amber-500/15 border-amber-500 text-amber-900 dark:text-amber-200 font-semibold'
                              : 'bg-white/60 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="truncate">{preset.name}</span>
                            {selected && <Check className="w-3 h-3 text-amber-600 dark:text-amber-400 shrink-0" />}
                          </div>
                          <div className="text-[10px] text-slate-400 truncate mt-0.5">
                            {preset.description}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* HTML Favicon Snippet */}
                  <div className="pt-2 border-t border-amber-500/10 flex items-center justify-between gap-3 flex-wrap">
                    <div className="flex items-center gap-2 font-mono text-[11px] text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 flex-1 overflow-x-auto">
                      <code>&lt;link rel="icon" type="image/x-icon" href="/favicon.ico"&gt;</code>
                    </div>
                    <button
                      onClick={async () => {
                        const ok = await copyTextToClipboard('<link rel="icon" type="image/x-icon" href="/favicon.ico">');
                        showToast(ok ? tr('HTML favicon tag copied', '已复制 HTML Favicon 引入标签', 'HTML Favicon タグをコピーしました') : tr('Copy failed', '复制失败', 'コピーに失敗しました'), ok ? 'success' : 'error');
                      }}
                      className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white rounded-lg font-medium text-xs flex items-center gap-1.5 transition-[transform,background-color,border-color,color,box-shadow,opacity] shadow-2xs shrink-0"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>{tr('Copy HTML Tag', '复制 HTML 引入代码', 'HTMLタグをコピー')}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Special Options when SVG is chosen */}
              {outputFormat === 'image/svg+xml' && (
                <div className="mt-3 p-3 bg-orange-500/5 dark:bg-orange-950/20 rounded-xl border border-orange-500/20 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <Code className="w-4 h-4 text-orange-500" />
                      <span>{tr('SVG vector wrapper preview (embedded bitmap, responsive scaling):', 'SVG 矢量容器代码预览 (已内嵌高清位图，自适应任意缩放)：', 'SVG ラッパープレビュー（画像埋込済み・レスポンシブ）：')}</span>
                    </span>
                    <button
                      onClick={async () => {
                        const ok = await copyTextToClipboard(svgContent);
                        showToast(ok ? tr('Full SVG code copied', '已复制完整 SVG 代码', 'SVGコードをコピーしました') : tr('Copy failed', '复制失败', 'コピーに失敗しました'), ok ? 'success' : 'error');
                      }}
                      className="text-orange-600 hover:text-orange-700 font-medium flex items-center gap-1"
                    >
                      <Copy className="w-3 h-3" />
                      <span>{tr('Copy Code', '复制代码', 'コードをコピー')}</span>
                    </button>
                  </div>
                  <pre className="p-2.5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 font-mono text-[11px] overflow-x-auto max-h-24 text-slate-600 dark:text-slate-300">
                    {svgContent ? svgContent.slice(0, 300) + '...' : tr('Generating...', '生成中...', '生成中...')}
                  </pre>
                </div>
              )}

              {/* Special Options when Base64 is chosen */}
              {outputFormat === 'text/base64' && (
                <div className="mt-3 p-3 bg-indigo-500/5 dark:bg-indigo-950/20 rounded-xl border border-indigo-500/20 space-y-2">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <Code className="w-4 h-4 text-indigo-500" />
                      <span>{tr(`Base64 DataURI preview (${base64Content.length.toLocaleString()} chars):`, `Base64 DataURI 预览 (字符长度: ${base64Content.length.toLocaleString()})：`, `Base64 DataURI プレビュー (${base64Content.length.toLocaleString()} 文字)：`)}</span>
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={async () => {
                          const ok = await copyTextToClipboard(`<img src="${base64Content}" alt="${fileName}" />`);
                          showToast(ok ? tr('HTML <img> tag copied', '已复制 HTML <img> 代码', 'HTML <img> タグをコピーしました') : tr('Copy failed', '复制失败', 'コピーに失敗しました'), ok ? 'success' : 'error');
                        }}
                        className="px-2 py-1 bg-white dark:bg-slate-800 border rounded text-slate-700 dark:text-slate-300 hover:bg-slate-50"
                      >
                        {tr('Copy HTML Tag', '复制 HTML 标签', 'HTMLタグをコピー')}
                      </button>
                      <button
                        onClick={async () => {
                          const ok = await copyTextToClipboard(`background-image: url("${base64Content}");`);
                          showToast(ok ? tr('CSS background-image copied', '已复制 CSS background-image', 'CSS background-image をコピーしました') : tr('Copy failed', '复制失败', 'コピーに失敗しました'), ok ? 'success' : 'error');
                        }}
                        className="px-2 py-1 bg-white dark:bg-slate-800 border rounded text-slate-700 dark:text-slate-300 hover:bg-slate-50"
                      >
                        {tr('Copy CSS BG', '复制 CSS 背景', 'CSS背景をコピー')}
                      </button>
                      <button
                        onClick={async () => {
                          const ok = await copyTextToClipboard(base64Content);
                          showToast(ok ? tr('Full DataURI copied', '已复制完整 DataURI', 'DataURI をコピーしました') : tr('Copy failed', '复制失败', 'コピーに失敗しました'), ok ? 'success' : 'error');
                        }}
                        className="px-2 py-1 bg-indigo-600 text-white rounded font-medium hover:bg-indigo-700"
                      >
                        {tr('Copy DataURI', '复制纯 DataURI', 'DataURIをコピー')}
                      </button>
                    </div>
                  </div>
                  <pre className="p-2.5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 font-mono text-[11px] overflow-x-auto max-h-24 text-slate-600 dark:text-slate-300 break-all">
                    {base64Content ? base64Content.slice(0, 360) + '...' : tr('Generating...', '生成中...', '生成中...')}
                  </pre>
                </div>
              )}
            </div>
          )}

          {/* Module 2: COMPRESS & SCALING */}
          {activeModule === 'compress' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-1 text-xs">
              {/* Quality Slider */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">{tr('Quality:', '压缩画质:', '圧縮品質:')}</span>
                  <span className="font-mono text-emerald-600 dark:text-emerald-400 font-bold">{quality}%</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="100"
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="w-full cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>{tr('Smallest file', '极限压缩 (体积最小)', '最小サイズ')}</span>
                  <span>{tr('High fidelity', '高保真画质', '高画質')}</span>
                </div>
              </div>

              {/* Scale Percent */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">{tr('Scale:', '尺寸等比缩放:', '拡大縮小:')}</span>
                  <span className="font-mono text-cyan-600 dark:text-cyan-400 font-bold">{scalePercent}%</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="100"
                  step="5"
                  value={scalePercent}
                  onChange={(e) => {
                    const p = Number(e.target.value);
                    setScalePercent(p);
                    if (srcImage) {
                      setCustomWidth(Math.round((srcImage.width * p) / 100));
                      setCustomHeight(Math.round((srcImage.height * p) / 100));
                    }
                  }}
                  className="w-full accent-cyan-500 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>25%</span>
                  <span>50%</span>
                  <span>75%</span>
                  <span>{tr('100% Original', '100% 原尺寸', '100% 等倍')}</span>
                </div>
              </div>

              {/* Exact Resolution */}
              <div className="space-y-1.5 sm:col-span-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">{tr('Exact resolution (px):', '精确分辨率调节 (px):', '解像度指定 (px):')}</span>
                  <label className="flex items-center gap-1.5 cursor-pointer text-[11px] text-slate-500">
                    <input
                      type="checkbox"
                      checked={lockAspect}
                      onChange={(e) => setLockAspect(e.target.checked)}
                      className="rounded"
                    />
                    <span>{tr('Lock aspect ratio', '锁定宽高比', '縦横比を固定')}</span>
                  </label>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 flex items-center bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 px-2">
                    <span className="text-slate-400 mr-1 text-[11px]">{tr('W', '宽', '幅')}</span>
                    <input
                      type="number"
                      value={customWidth}
                      onChange={(e) => handleWidthChange(Number(e.target.value))}
                      className="w-full py-1 bg-transparent text-center font-mono outline-none text-slate-800 dark:text-slate-200"
                    />
                    <span className="text-slate-400 text-[11px]">px</span>
                  </div>
                  <span className="text-slate-400">×</span>
                  <div className="flex-1 flex items-center bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 px-2">
                    <span className="text-slate-400 mr-1 text-[11px]">{tr('H', '高', '高')}</span>
                    <input
                      type="number"
                      value={customHeight}
                      onChange={(e) => handleHeightChange(Number(e.target.value))}
                      className="w-full py-1 bg-transparent text-center font-mono outline-none text-slate-800 dark:text-slate-200"
                    />
                    <span className="text-slate-400 text-[11px]">px</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Module 3: EDIT & FILTERS */}
          {activeModule === 'edit' && (
            <div className="space-y-4 pt-1 text-xs">
              {/* Orientation Controls */}
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-semibold text-slate-700 dark:text-slate-200 mr-2">
                  {tr('Rotate & Flip:', '旋转与翻转:', '回転と反転:')}
                </span>
                <button
                  onClick={() => setRotation((r) => (r + 90) % 360)}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 flex items-center gap-1.5"
                >
                  <RotateCw className="w-3.5 h-3.5 text-indigo-500" />
                  <span>{tr('CW 90°', '顺时针 90°', '右に 90°')}</span>
                </button>
                <button
                  onClick={() => setRotation((r) => (r + 270) % 360)}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-indigo-500" />
                  <span>{tr('CCW 90°', '逆时针 90°', '左に 90°')}</span>
                </button>
                <button
                  onClick={() => setFlipH((f) => !f)}
                  className={`px-3 py-1.5 rounded-lg border flex items-center gap-1.5 transition-[transform,background-color,border-color,color,box-shadow,opacity] ${
                    flipH
                      ? 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-500 text-indigo-600 font-semibold'
                      : 'bg-slate-100 dark:bg-slate-800 border-transparent text-slate-700 dark:text-slate-200'
                  }`}
                >
                  <FlipHorizontal className="w-3.5 h-3.5" />
                  <span>{tr('Flip H', '水平镜像', '左右反転')}</span>
                </button>
                <button
                  onClick={() => setFlipV((f) => !f)}
                  className={`px-3 py-1.5 rounded-lg border flex items-center gap-1.5 transition-[transform,background-color,border-color,color,box-shadow,opacity] ${
                    flipV
                      ? 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-500 text-indigo-600 font-semibold'
                      : 'bg-slate-100 dark:bg-slate-800 border-transparent text-slate-700 dark:text-slate-200'
                  }`}
                >
                  <FlipVertical className="w-3.5 h-3.5" />
                  <span>{tr('Flip V', '垂直镜像', '上下反転')}</span>
                </button>
                <button
                  onClick={() => setInvert((inv) => !inv)}
                  className={`px-3 py-1.5 rounded-lg border flex items-center gap-1.5 transition-[transform,background-color,border-color,color,box-shadow,opacity] ${
                    invert
                      ? 'bg-purple-50 dark:bg-purple-950/40 border-purple-500 text-purple-600 font-semibold'
                      : 'bg-slate-100 dark:bg-slate-800 border-transparent text-slate-700 dark:text-slate-200'
                  }`}
                >
                  <span>{tr('Invert Colors', '反色 (Invert)', '色反転 (Invert)')}</span>
                </button>
              </div>

              {/* Live Image Filter Sliders */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-2">
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-500">{tr('Brightness', '亮度', '明るさ')}</span>
                    <span className="font-mono">{brightness}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="200"
                    value={brightness}
                    onChange={(e) => setBrightness(Number(e.target.value))}
                    className="w-full accent-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-500">{tr('Contrast', '对比度', 'コントラスト')}</span>
                    <span className="font-mono">{contrast}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="200"
                    value={contrast}
                    onChange={(e) => setContrast(Number(e.target.value))}
                    className="w-full accent-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-500">{tr('Saturation', '饱和度', '彩度')}</span>
                    <span className="font-mono">{saturation}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="200"
                    value={saturation}
                    onChange={(e) => setSaturation(Number(e.target.value))}
                    className="w-full accent-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-500">{tr('Grayscale', '黑白灰度', 'グレースケール')}</span>
                    <span className="font-mono">{grayscale}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={grayscale}
                    onChange={(e) => setGrayscale(Number(e.target.value))}
                    className="w-full accent-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-500">{tr('Blur', '平滑模糊', 'ぼかし')}</span>
                    <span className="font-mono">{blur}px</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="15"
                    value={blur}
                    onChange={(e) => setBlur(Number(e.target.value))}
                    className="w-full accent-indigo-500"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Real-time Visual Stage */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1 min-h-[350px]">
          {/* Left: Original Preview Card */}
          <div className="flex flex-col p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <span className="w-2 h-2 rounded-full bg-slate-400" />
                <span>{tr('Original', '原图 (Original)', '元画像 (Original)')}</span>
              </div>
              <div className="text-[11px] text-slate-500 font-mono">
                {originalWidth}×{originalHeight} · {formatSize(originalSize)}
              </div>
            </div>

            <div
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 flex items-center justify-center p-4 bg-slate-100/70 dark:bg-slate-950/60 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 relative overflow-hidden group cursor-pointer min-h-[220px]"
            >
              {srcImage ? (
                <img
                  src={srcImage.src}
                  alt="Original"
                  className="max-w-full max-h-[340px] object-contain rounded-lg shadow-sm transition-transform group-hover:scale-102"
                />
              ) : (
                <div className="text-center text-slate-400 text-xs space-y-2">
                  <Upload className="w-8 h-8 mx-auto text-slate-300" />
                  <p>{tr('Drop an image here or click to upload', '拖拽图片至此，或点击上传', '画像をドロップ、またはクリックして選択')}</p>
                </div>
              )}
            </div>
          </div>

          {/* Right: Processed Preview & Scenario Simulation */}
          <div className="flex flex-col p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>{tr('Processed Result', '转换与处理结果 (Result)', '処理結果 (Result)')}</span>
                {isProcessing && <span className="text-[11px] text-slate-400">({tr('Rendering...', '生成中...', '処理中...')})</span>}
              </div>
              <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-mono font-bold">
                {resultWidth}×{resultHeight} · {formatSize(resultBlob?.size || 0)}
              </div>
            </div>

            {/* Standard Canvas Visual Display */}
            <div className="flex-1 flex items-center justify-center p-4 bg-slate-100/70 dark:bg-slate-950/60 rounded-xl border border-slate-200 dark:border-slate-800 relative overflow-hidden min-h-[200px]">
              {resultUrl ? (
                <img
                  src={resultUrl}
                  alt="Result"
                  className="max-w-full max-h-[260px] object-contain rounded-lg shadow-sm"
                />
              ) : (
                <div className="text-center text-slate-400 text-xs">
                  {tr('No result yet', '暂无处理结果', 'まだ結果がありません')}
                </div>
              )}
            </div>

            {/* If ICO: Display Multi-Resolution Crisp Preview + Browser Tab Simulation */}
            {outputFormat === 'image/x-icon' && (
              <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                {/* 1. Multi-Resolution Icon Grid */}
                {icoPreviews.length > 0 && (
                  <div>
                    <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1.5 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-amber-500" />
                      <span>{tr('Included ICO resolutions (pixel-sharp previews):', 'ICO 包含的分辨率切片 (实际像素点对点锐利渲染)：', 'ICO に含まれる解像度プレビュー：')}</span>
                    </div>
                    <div className="flex items-center gap-3 overflow-x-auto p-2 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200/80 dark:border-slate-800">
                      {icoPreviews.map((item, idx) => (
                        <div key={idx} className="flex flex-col items-center gap-1 shrink-0">
                          <div className="w-12 h-12 flex items-center justify-center bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-1 shadow-2xs">
                            <img
                              src={item.url}
                              alt={`${item.size}px`}
                              style={{ width: Math.min(item.size, 40), height: Math.min(item.size, 40) }}
                              className="object-contain"
                            />
                          </div>
                          <span className="text-[10px] font-mono text-slate-500">{item.size}×{item.size}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 2. Interactive Real-World Browser Tab Mockup */}
                <div>
                  <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1.5 flex items-center justify-between gap-2 flex-wrap">
                    <span className="flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5 text-cyan-500" />
                      <span>{tr('Browser Tab Favicon Preview:', '浏览器标签页效果实时推演 (Browser Favicon Preview)：', 'ブラウザタブのプレビュー：')}</span>
                    </span>
                    <input
                      type="text"
                      value={previewTabTitle}
                      onChange={(e) => setPreviewTabTitle(e.target.value)}
                      placeholder={tr('Custom tab title', '自定义标签标题', 'タブタイトル')}
                      className="text-[10px] px-2 py-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded text-slate-700 dark:text-slate-300 outline-none w-36"
                    />
                  </div>

                  {/* Browser Chrome Frame */}
                  <div className="rounded-xl overflow-hidden border border-slate-300 dark:border-slate-700 bg-slate-200 dark:bg-slate-800/90 text-xs shadow-xs">
                    {/* Browser Tab Bar */}
                    <div className="flex items-center px-2 pt-2 gap-1 bg-slate-300 dark:bg-slate-850">
                      {/* Window Dots */}
                      <div className="flex items-center gap-1.5 mr-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-red-400 inline-block" />
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" />
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block" />
                      </div>

                      {/* The Simulated Active Tab */}
                      <div className="flex items-center gap-2 px-3 py-1.5 bg-white dark:bg-slate-900 rounded-t-lg border-t border-x border-slate-200 dark:border-slate-800 max-w-[240px] shadow-2xs">
                        {resultUrl ? (
                          <img
                            src={icoPreviews[0]?.url || resultUrl}
                            alt="Favicon"
                            className="w-4 h-4 object-contain shrink-0"
                          />
                        ) : (
                          <Globe className="w-4 h-4 text-slate-400" />
                        )}
                        <span className="truncate text-[11px] font-medium text-slate-800 dark:text-slate-200">
                          {previewTabTitle || tr('My Website', '我的网站', 'マイサイト')}
                        </span>
                        <span className="text-slate-400 text-[10px] ml-auto">×</span>
                      </div>
                    </div>

                    {/* URL Bar */}
                    <div className="px-3 py-1.5 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2">
                      <div className="flex items-center gap-1.5 flex-1 bg-slate-100 dark:bg-slate-800 rounded-md px-2 py-0.5 text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                        <span className="text-emerald-500">🔒</span>
                        <span>https://my-awesome-app.dev/</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </ToolLayout>
  );
};
