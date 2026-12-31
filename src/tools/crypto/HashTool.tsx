import React, { useState, useMemo } from 'react';
import { ToolLayout } from '../../components/common/ToolLayout';
import { TOOLS_LIST } from '../registry';
import { useApp } from '../../context/AppContext';
import { copyTextToClipboard } from '../../utils/clipboard';
import CryptoJS from 'crypto-js';
import { Copy, Key, Hash } from 'lucide-react';

const toolMeta = TOOLS_LIST.find((t) => t.id === 'hash-calculator')!;

export const HashTool: React.FC = () => {
  const { showToast, tr } = useApp();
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

  const handleCopy = async (val: string, name: string) => {
    const ok = await copyTextToClipboard(val);
    if (ok) {
      showToast(tr(`Copied ${name} hash`, `已复制 ${name} 哈希值`, `${name} ハッシュをコピーしました`));
    } else {
      showToast(tr('Copy failed, please copy manually', '复制失败，请手动复制', 'コピーに失敗しました。手動でコピーしてください'), 'error');
    }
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
          <span>{tr('Length:', '文本长度:', '文字数:')} {input.length} {tr('chars', '字符', '文字')}</span>
          <span>{tr('Mode:', '模式:', 'モード:')} {hmacKey ? tr('HMAC (Enabled)', 'HMAC 密钥散列 (已启用)', 'HMAC (有効)') : tr('Standard Hash', '普通散列计算', '通常ハッシュ')}</span>
          <span>{tr('Format:', '格式:', '形式:')} {outputFormat === 'hex' ? (isUppercase ? tr('HEX Uppercase', 'HEX 大写', 'HEX 大文字') : tr('HEX Lowercase', 'HEX 小写', 'HEX 小文字')) : 'Base64'}</span>
        </div>
      }
    >
      <div className="flex flex-col h-full gap-4">
        {/* Input & HMAC controls */}
        <div className="flex flex-col gap-3 p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between gap-2 flex-wrap text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              {tr('Plaintext Input', '待计算原始文本 (Plaintext)', '入力テキスト (Plaintext)')}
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
                  {tr('Hex', '十六进制 (Hex)', '16進数 (Hex)')}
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
                  <span>{tr('Uppercase (A-F)', '大写 (A-F)', '大文字 (A-F)')}</span>
                </label>
              )}
            </div>
          </div>

          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={tr('Enter text to hash...', '在此输入需要计算散列的字符串...', 'ハッシュ化する文字列を入力...')}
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
              placeholder={tr('Optional HMAC secret key (leave empty for standard hash)...', 'HMAC 密钥 (留空则执行常规散列，输入密钥自动切换为对应 HMAC 模式)...', 'HMAC キー（空欄の場合は通常ハッシュ）...')}
              className="flex-1 px-3 py-1.5 text-xs font-mono rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800 dark:text-slate-200 placeholder-slate-400"
            />
          </div>
        </div>

        {/* Results List */}
        <div className="flex-1 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col">
          <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Hash className="w-4 h-4 text-emerald-500" />
              <span>{tr('Hash Digests', '各哈希散列算法即时计算结果', 'ハッシュ計算結果')}</span>
            </div>
            <span className="text-slate-400">{tr(`${hashes.length} algorithms`, `共 ${hashes.length} 个散列算法`, `${hashes.length} アルゴリズム`)}</span>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60 p-2 space-y-1">
            {hashes.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs">
                {tr('Enter text above to compute hashes in real time', '在上方输入字符串即可实时获得哈希散列结果', '上に文字列を入力するとリアルタイムで計算されます')}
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
                    <span>{tr('Copy', '复制', 'コピー')}</span>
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
