import React, { useState } from 'react';
import { ToolLayout } from '../../components/common/ToolLayout';
import { TOOLS_LIST } from '../registry';
import { useApp } from '../../context/AppContext';
import {
  Copy,
  Upload,
  Image as ImageIcon,
  FileText,
  Download,
  Check,
  AlertCircle,
} from 'lucide-react';

const toolMeta = TOOLS_LIST.find((t) => t.id === 'base64-converter')!;

export const Base64Tool: React.FC = () => {
  const { showToast, layoutMode } = useApp();
  const [activeTab, setActiveTab] = useState<'text' | 'image'>('text');

  // Text tab states
  const [textInput, setTextInput] = useState(toolMeta.sampleInput || '');
  const [textOutput, setTextOutput] = useState('');
  const [isUrlSafe, setIsUrlSafe] = useState(false);

  // Image tab states
  const [imageDataUrl, setImageDataUrl] = useState('');
  const [imageMeta, setImageMeta] = useState<{
    name: string;
    size: number;
    type: string;
    width?: number;
    height?: number;
  } | null>(null);

  const encodeText = (str: string, urlSafe = isUrlSafe) => {
    try {
      // UTF-8 safe base64 encoding
      const utf8Bytes = new TextEncoder().encode(str);
      let binary = '';
      for (let i = 0; i < utf8Bytes.length; i++) {
        binary += String.fromCharCode(utf8Bytes[i]);
      }
      let b64 = btoa(binary);
      if (urlSafe) {
        b64 = b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      }
      return b64;
    } catch {
      return '';
    }
  };

  const decodeText = (b64: string) => {
    try {
      let str = b64.trim();
      str = str.replace(/-/g, '+').replace(/_/g, '/');
      while (str.length % 4) {
        str += '=';
      }
      const binary = atob(str);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      return new TextDecoder().decode(bytes);
    } catch {
      throw new Error('无效的 Base64 编码字符串');
    }
  };

  const handleEncode = () => {
    const res = encodeText(textInput);
    setTextOutput(res);
    showToast('文本已转为 Base64');
  };

  const handleDecode = () => {
    try {
      const res = decodeText(textInput);
      setTextOutput(res);
      showToast('Base64 已解码为明文');
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleImageUpload = (file: File) => {
    if (!file.type.startsWith('image/')) {
      showToast('请选择有效的图片文件', 'warning');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setImageDataUrl(result);

      // Measure dimensions
      const img = new Image();
      img.onload = () => {
        setImageMeta({
          name: file.name,
          size: file.size,
          type: file.type,
          width: img.width,
          height: img.height,
        });
      };
      img.src = result;
      showToast('图片已转换为 Base64 Data URL');
    };
    reader.readAsDataURL(file);
  };

  const handleCopy = (content: string) => {
    if (!content) return;
    navigator.clipboard.writeText(content);
    showToast('已复制到剪贴板');
  };

  return (
    <ToolLayout
      tool={toolMeta}
      showLayoutToggle={true}
      onClear={() => {
        setTextInput('');
        setTextOutput('');
        setImageDataUrl('');
        setImageMeta(null);
      }}
      onLoadSample={() => {
        setTextInput(toolMeta.sampleInput || '');
        setTextOutput(encodeText(toolMeta.sampleInput || ''));
      }}
    >
      <div className="flex flex-col h-full gap-4">
        {/* Tab switch */}
        <div className="flex items-center justify-between p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex-wrap gap-2">
          <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs">
            <button
              onClick={() => setActiveTab('text')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium transition-[transform,background-color,border-color,color,box-shadow,opacity] ${
                activeTab === 'text'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>文本 Base64 互转</span>
            </button>
            <button
              onClick={() => setActiveTab('image')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium transition-[transform,background-color,border-color,color,box-shadow,opacity] ${
                activeTab === 'image'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>图片与 Data URL 互转</span>
            </button>
          </div>

          {activeTab === 'text' && (
            <div className="flex items-center gap-2">
              <label className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isUrlSafe}
                  onChange={(e) => setIsUrlSafe(e.target.checked)}
                  className="rounded border-slate-300 text-emerald-500 focus:ring-emerald-500"
                />
                <span>URL-Safe 模式 (- 与 _)</span>
              </label>
              <button
                onClick={handleEncode}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg text-white transition-opacity"
                style={{ backgroundColor: 'var(--primary)' }}
              >
                编码 (Encode)
              </button>
              <button
                onClick={handleDecode}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-100 transition-colors"
              >
                解码 (Decode)
              </button>
            </div>
          )}
        </div>

        {/* Text Mode */}
        {activeTab === 'text' && (
          <div
            className={`flex-1 grid gap-4 min-h-[440px] ${
              layoutMode === 'split' ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'
            }`}
          >
            <div className="flex flex-col min-h-[220px] sm:min-h-[260px] lg:min-h-0 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-200">输入内容</span>
                <span className="text-slate-400 font-mono">{textInput.length} 字符</span>
              </div>
              <textarea
                value={textInput}
                onChange={(e) => {
                  setTextInput(e.target.value);
                  // Auto encode on typing
                  setTextOutput(encodeText(e.target.value));
                }}
                placeholder="在此输入需要编码的明文字符串，或需要解码的 Base64 编码..."
                className="flex-1 w-full p-4 font-mono text-xs leading-relaxed bg-transparent resize-none focus:outline-none text-slate-800 dark:text-slate-200"
                spellCheck={false}
              />
            </div>

            <div className="flex flex-col min-h-[220px] sm:min-h-[260px] lg:min-h-0 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-200">转换结果</span>
                <button
                  onClick={() => handleCopy(textOutput)}
                  disabled={!textOutput}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 transition-colors"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>复制</span>
                </button>
              </div>
              <textarea
                value={textOutput}
                readOnly
                placeholder="结果将在此实时呈现..."
                className="flex-1 w-full p-4 font-mono text-xs leading-relaxed bg-slate-50/40 dark:bg-slate-900/60 resize-none focus:outline-none text-slate-800 dark:text-slate-200 select-all"
                spellCheck={false}
              />
            </div>
          </div>
        )}

        {/* Image Mode */}
        {activeTab === 'image' && (
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Upload & Preview */}
            <div className="flex flex-col gap-4">
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (e.dataTransfer.files?.[0]) {
                    handleImageUpload(e.dataTransfer.files[0]);
                  }
                }}
                className="flex-1 min-h-[220px] p-6 border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-emerald-500 dark:hover:border-emerald-500 rounded-2xl bg-white dark:bg-slate-900 flex flex-col items-center justify-center text-center cursor-pointer transition-colors"
              >
                <input
                  type="file"
                  id="img-upload"
                  accept="image/*"
                  onChange={(e) => {
                    if (e.target.files?.[0]) {
                      handleImageUpload(e.target.files[0]);
                    }
                  }}
                  className="hidden"
                />
                <label htmlFor="img-upload" className="cursor-pointer flex flex-col items-center">
                  <div
                    className="p-3 rounded-2xl mb-3 text-white shadow-sm"
                    style={{ backgroundColor: 'var(--primary)' }}
                  >
                    <Upload className="w-6 h-6" />
                  </div>
                  <div className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                    点击选择图片 或 拖拽图片至此
                  </div>
                  <div className="text-xs text-slate-400 mt-1">
                    支持 PNG, JPG, WEBP, GIF, SVG 等常见格式
                  </div>
                </label>
              </div>

              {/* Image Preview Box */}
              {imageDataUrl && (
                <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
                  <img
                    src={imageDataUrl}
                    alt="Preview"
                    className="w-20 h-20 object-contain rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800"
                  />
                  {imageMeta && (
                    <div className="text-xs space-y-1 text-slate-600 dark:text-slate-300">
                      <div className="font-semibold text-slate-900 dark:text-white truncate max-w-xs">
                        {imageMeta.name}
                      </div>
                      <div>格式: {imageMeta.type}</div>
                      <div>
                        尺寸: {imageMeta.width} × {imageMeta.height} 像素
                      </div>
                      <div>体积: {(imageMeta.size / 1024).toFixed(1)} KB</div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Base64 Output */}
            <div className="flex flex-col bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  Data URL 编码输出
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleCopy(imageDataUrl)}
                    disabled={!imageDataUrl}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 transition-colors"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>复制 Data URL</span>
                  </button>
                  <button
                    onClick={() => handleCopy(`<img src="${imageDataUrl}" alt="" />`)}
                    disabled={!imageDataUrl}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 transition-colors"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>复制 &lt;img&gt;</span>
                  </button>
                </div>
              </div>
              <textarea
                value={imageDataUrl}
                onChange={(e) => {
                  setImageDataUrl(e.target.value);
                }}
                placeholder="拖拽或上传图片后，此处显示 data:image/...;base64, 字符串；亦可直接粘贴 Base64 字符串反向预览图片..."
                className="flex-1 w-full p-4 font-mono text-xs leading-relaxed bg-slate-50/40 dark:bg-slate-900/60 resize-none focus:outline-none text-slate-800 dark:text-slate-200 select-all"
                spellCheck={false}
              />
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
};
