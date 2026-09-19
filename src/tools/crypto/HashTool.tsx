import React, { useState, useMemo } from 'react';
import { ToolLayout } from '../../components/common/ToolLayout';
import { TOOLS_LIST } from '../registry';
import { useApp } from '../../context/AppContext';
import CryptoJS from 'crypto-js';
import { Copy, Key, Hash } from 'lucide-react';

const toolMeta = TOOLS_LIST.find((t) => t.id === 'hash-calculator')!;

export const HashTool: React.FC = () => {
  const { showToast } = useApp();
  const [input, setInput] = useState(toolMeta.sampleInput || '');
  const [hmacKey, setHmacKey] = useState('');
  const [isUppercase, setIsUppercase] = useState(false);
  const [outputFormat, setOutputFormat] = useState<'hex' | 'base64'>('hex');

  const hashes = useMemo(() => {
    if (!input) return [];

    const stringify = (wordArray: CryptoJS.lib.WordArray) => {
      let res =
        outputFormat === 'hex'
          ? CryptoJS.enc.Hex.stringify(wordArray)
          : CryptoJS.enc.Base64.stringify(wordArray);
      return isUppercase && outputFormat === 'hex' ? res.toUpperCase() : res;
    };

    const isHmac = Boolean(hmacKey.trim());

    const algorithms = [
      {
        name: 'MD5',
        bits: 128,
        hash: isHmac
          ? stringify(CryptoJS.HmacMD5(input, hmacKey))
          : stringify(CryptoJS.MD5(input)),
      },
      {
        name: 'SHA-1',
        bits: 160,
        hash: isHmac
          ? stringify(CryptoJS.HmacSHA1(input, hmacKey))
          : stringify(CryptoJS.SHA1(input)),
      },
      {
        name: 'SHA-224',
        bits: 224,
        hash: isHmac
          ? stringify(CryptoJS.HmacSHA224(input, hmacKey))
          : stringify(CryptoJS.SHA224(input)),
      },
      {
        name: 'SHA-256',
        bits: 256,
        hash: isHmac
          ? stringify(CryptoJS.HmacSHA256(input, hmacKey))
          : stringify(CryptoJS.SHA256(input)),
      },
      {
        name: 'SHA-384',
        bits: 384,
        hash: isHmac
          ? stringify(CryptoJS.HmacSHA384(input, hmacKey))
          : stringify(CryptoJS.SHA384(input)),
      },
      {
        name: 'SHA-512',
        bits: 512,
        hash: isHmac
          ? stringify(CryptoJS.HmacSHA512(input, hmacKey))
          : stringify(CryptoJS.SHA512(input)),
      },
      {
        name: 'RIPEMD-160',
        bits: 160,
        hash: isHmac
          ? stringify(CryptoJS.HmacRIPEMD160(input, hmacKey))
          : stringify(CryptoJS.RIPEMD160(input)),
      },
    ];

    return algorithms;
  }, [input, hmacKey, isUppercase, outputFormat]);

  const handleCopy = (val: string, name: string) => {
    navigator.clipboard.writeText(val);
    showToast(`已复制 ${name} 哈希值`);
  };

  return (
    <ToolLayout
      tool={toolMeta}
      onClear={() => {
        setInput('');
        setHmacKey('');
      }}
      onLoadSample={() => setInput(toolMeta.sampleInput || '')}
      statusBar={
        <div className="flex items-center gap-4 flex-wrap">
          <span>文本长度: {input.length} 字符</span>
          <span>模式: {hmacKey ? 'HMAC 密钥散列 (已启用)' : '普通散列计算'}</span>
          <span>格式: {outputFormat === 'hex' ? (isUppercase ? 'HEX 大写' : 'HEX 小写') : 'Base64'}</span>
        </div>
      }
    >
      <div className="flex flex-col h-full gap-4">
        {/* Input & HMAC controls */}
        <div className="flex flex-col gap-3 p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between gap-2 flex-wrap text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              待计算原始文本 (Plaintext)
            </span>
            <div className="flex items-center gap-2">
              <div className="inline-flex rounded-lg p-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <button
                  onClick={() => setOutputFormat('hex')}
                  className={`px-2 py-1 rounded-md whitespace-nowrap shrink-0 transition-colors ${
                    outputFormat === 'hex'
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white font-medium shadow-xs'
                      : 'text-slate-500'
                  }`}
                >
                  十六进制 (Hex)
                </button>
                <button
                  onClick={() => setOutputFormat('base64')}
                  className={`px-2 py-1 rounded-md whitespace-nowrap shrink-0 transition-colors ${
                    outputFormat === 'base64'
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white font-medium shadow-xs'
                      : 'text-slate-500'
                  }`}
                >
                  Base64
                </button>
              </div>

              {outputFormat === 'hex' && (
                <label className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 cursor-pointer ml-1 whitespace-nowrap shrink-0">
                  <input
                    type="checkbox"
                    checked={isUppercase}
                    onChange={(e) => setIsUppercase(e.target.checked)}
                    className="rounded border-slate-300 text-emerald-500"
                  />
                  <span>大写 (A-F)</span>
                </label>
              )}
            </div>
          </div>

          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="在此输入需要计算散列的字符串..."
            className="w-full h-24 p-3 font-mono text-xs leading-relaxed bg-slate-50/60 dark:bg-slate-800/40 rounded-lg border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800 dark:text-slate-200"
            spellCheck={false}
          />

          {/* HMAC Secret Key option */}
          <div className="flex items-center gap-2 pt-1">
            <Key className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              value={hmacKey}
              onChange={(e) => setHmacKey(e.target.value)}
              placeholder="HMAC 密钥 (留空则执行常规散列，输入密钥自动切换为对应 HMAC 模式)..."
              className="flex-1 px-3 py-1.5 text-xs font-mono rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800 dark:text-slate-200 placeholder-slate-400"
            />
          </div>
        </div>

        {/* Results List */}
        <div className="flex-1 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col">
          <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Hash className="w-4 h-4 text-emerald-500" />
              <span>各哈希散列算法即时计算结果</span>
            </div>
            <span className="text-slate-400">共 {hashes.length} 个散列算法</span>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60 p-2 space-y-1">
            {hashes.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs">
                在上方输入字符串即可实时获得哈希散列结果
              </div>
            ) : (
              hashes.map((item) => (
                <div
                  key={item.name}
                  className="p-3 rounded-lg hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-bold text-xs text-slate-900 dark:text-white">
                        {hmacKey ? `HMAC-${item.name}` : item.name}
                      </span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-400 font-mono whitespace-nowrap shrink-0 leading-none">
                        {item.bits} bits
                      </span>
                    </div>
                    <div className="font-mono text-xs text-emerald-700 dark:text-emerald-400 break-all select-all">
                      {item.hash}
                    </div>
                  </div>

                  <button
                    onClick={() => handleCopy(item.hash, item.name)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors shrink-0 self-start sm:self-center"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>复制</span>
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </ToolLayout>
  );
};
