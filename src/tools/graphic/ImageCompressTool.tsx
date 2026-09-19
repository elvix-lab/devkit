import React, { useState, useRef } from 'react';
import { ToolLayout } from '../../components/common/ToolLayout';
import { TOOLS_LIST } from '../registry';
import { useApp } from '../../context/AppContext';
import { Upload, Download, Image as ImageIcon, Check, RefreshCw, FileText } from 'lucide-react';

const toolMeta = TOOLS_LIST.find((t) => t.id === 'image-compressor')!;

export const ImageCompressTool: React.FC = () => {
  const { showToast } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [originalPreview, setOriginalPreview] = useState<string>('');
  const [compressedBlob, setCompressedBlob] = useState<Blob | null>(null);
  const [compressedPreview, setCompressedPreview] = useState<string>('');

  const [quality, setQuality] = useState<number>(0.8);
  const [outputFormat, setOutputFormat] = useState<'image/webp' | 'image/jpeg' | 'image/png'>('image/webp');
  const [maxWidth, setMaxWidth] = useState<number>(1920);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFileSelect = (file: File) => {
    if (!file.type.startsWith('image/')) {
      showToast('请选择有效的图片文件', 'error');
      return;
    }
    setOriginalFile(file);
    const url = URL.createObjectURL(file);
    setOriginalPreview(url);
    compressImage(file, quality, outputFormat, maxWidth);
  };

  const compressImage = (
    file: File,
    q: number,
    fmt: 'image/webp' | 'image/jpeg' | 'image/png',
    maxW: number
  ) => {
    setIsProcessing(true);
    const img = new Image();
    img.src = URL.createObjectURL(file);
    img.onload = () => {
      let width = img.width;
      let height = img.height;

      if (width > maxW) {
        height = Math.round((height * maxW) / width);
        width = maxW;
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        setIsProcessing(false);
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (blob) {
            setCompressedBlob(blob);
            if (compressedPreview) URL.revokeObjectURL(compressedPreview);
            setCompressedPreview(URL.createObjectURL(blob));
          }
          setIsProcessing(false);
        },
        fmt,
        q
      );
    };
  };

  const handleQualityChange = (newQ: number) => {
    setQuality(newQ);
    if (originalFile) {
      compressImage(originalFile, newQ, outputFormat, maxWidth);
    }
  };

  const handleFormatChange = (fmt: 'image/webp' | 'image/jpeg' | 'image/png') => {
    setOutputFormat(fmt);
    if (originalFile) {
      compressImage(originalFile, quality, fmt, maxWidth);
    }
  };

  const handleDownload = () => {
    if (!compressedBlob) return;
    const ext = outputFormat === 'image/webp' ? 'webp' : outputFormat === 'image/png' ? 'png' : 'jpg';
    const a = document.createElement('a');
    a.href = compressedPreview;
    a.download = `compressed-${Date.now()}.${ext}`;
    a.click();
    showToast('已开始下载压缩图片');
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  const savedPercent =
    originalFile && compressedBlob
      ? Math.round(((originalFile.size - compressedBlob.size) / originalFile.size) * 100)
      : 0;

  return (
    <ToolLayout
      tool={toolMeta}
      onClear={() => {
        setOriginalFile(null);
        setOriginalPreview('');
        setCompressedBlob(null);
        setCompressedPreview('');
      }}
      statusBar={
        <div className="flex items-center gap-4 flex-wrap">
          {originalFile && compressedBlob && (
            <>
              <span>原文件: {formatSize(originalFile.size)}</span>
              <span>压缩后: {formatSize(compressedBlob.size)}</span>
              <span className="text-emerald-600 font-bold">体积节省: {savedPercent}%</span>
            </>
          )}
        </div>
      }
    >
      <div className="flex flex-col h-full gap-4">
        {/* Upload & Controls */}
        <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <input
            type="file"
            ref={fileInputRef}
            onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
            accept="image/png, image/jpeg, image/webp, image/bmp"
            className="hidden"
          />

          {!originalFile ? (
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (e.dataTransfer.files?.[0]) handleFileSelect(e.dataTransfer.files[0]);
              }}
              className="p-8 border-2 border-dashed border-slate-200 dark:border-slate-800 hover:border-emerald-500 dark:hover:border-emerald-500 rounded-xl flex flex-col items-center justify-center gap-3 cursor-pointer transition-colors bg-slate-50/50 dark:bg-slate-800/30"
            >
              <div className="p-3 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400">
                <Upload className="w-6 h-6" />
              </div>
              <div className="text-center">
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  点击浏览本地图片 或 直接将图片拖拽至此处
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                  支持 PNG, JPG/JPEG, WebP 等，所有处理均在浏览器本地离线完成，绝不上传任何服务器
                </p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                  <ImageIcon className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    {originalFile.name}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    原始大小: {formatSize(originalFile.size)}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  更换图片
                </button>
                <button
                  onClick={handleDownload}
                  disabled={!compressedBlob}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white shadow-xs disabled:opacity-40"
                  style={{ backgroundColor: 'var(--primary)' }}
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>下载压缩图片</span>
                </button>
              </div>
            </div>
          )}

          {/* Compress Configuration Settings */}
          {originalFile && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
              <div>
                <div className="flex items-center justify-between text-slate-600 dark:text-slate-300 mb-1">
                  <span>压缩品质 (Quality): {Math.round(quality * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0.1}
                  max={1.0}
                  step={0.05}
                  value={quality}
                  onChange={(e) => handleQualityChange(Number(e.target.value))}
                  className="w-full accent-emerald-500"
                />
              </div>

              <div>
                <label className="block text-slate-600 dark:text-slate-300 mb-1">
                  目标输出格式:
                </label>
                <select
                  value={outputFormat}
                  onChange={(e) => handleFormatChange(e.target.value as any)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none"
                >
                  <option value="image/webp">WebP (推荐，超高压缩率)</option>
                  <option value="image/jpeg">JPEG (照片摄影推荐)</option>
                  <option value="image/png">PNG (保留无损透明度)</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-600 dark:text-slate-300 mb-1">
                  限制最大宽度 (等比缩放):
                </label>
                <select
                  value={maxWidth}
                  onChange={(e) => {
                    setMaxWidth(Number(e.target.value));
                    compressImage(originalFile, quality, outputFormat, Number(e.target.value));
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none"
                >
                  <option value={1920}>1920 px (全高清 FHD)</option>
                  <option value={1280}>1280 px (高清 HD)</option>
                  <option value={800}>800 px (社交图/移动端)</option>
                  <option value={4000}>保持原图最大尺寸</option>
                </select>
              </div>
            </div>
          )}
        </div>

        {/* Comparison Preview Boxes */}
        {originalFile && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1">
            {/* Original */}
            <div className="flex flex-col bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-200">原图预览</span>
                <span className="font-mono text-slate-400">{formatSize(originalFile.size)}</span>
              </div>
              <div className="flex-1 p-4 flex items-center justify-center bg-slate-100/50 dark:bg-slate-950/50 overflow-hidden">
                <img
                  src={originalPreview}
                  alt="Original"
                  className="max-w-full max-h-[340px] object-contain rounded-lg shadow-sm"
                />
              </div>
            </div>

            {/* Compressed */}
            <div className="flex flex-col bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    压缩后预览
                  </span>
                  {savedPercent > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold text-[10px]">
                      体积缩减 -{savedPercent}%
                    </span>
                  )}
                </div>
                <span className="font-mono text-emerald-600 dark:text-emerald-400 font-bold">
                  {compressedBlob ? formatSize(compressedBlob.size) : '处理中...'}
                </span>
              </div>
              <div className="flex-1 p-4 flex items-center justify-center bg-slate-100/50 dark:bg-slate-950/50 overflow-hidden">
                {compressedPreview && (
                  <img
                    src={compressedPreview}
                    alt="Compressed"
                    className="max-w-full max-h-[340px] object-contain rounded-lg shadow-sm"
                  />
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
};
