import React, { useState } from 'react';
import { ToolLayout } from '../../components/common/ToolLayout';
import { TOOLS_LIST } from '../registry';
import { useApp } from '../../context/AppContext';
import CryptoJS from 'crypto-js';
import { Copy, Key, Dices, Lock, Unlock, AlertCircle } from 'lucide-react';

const toolMeta = TOOLS_LIST.find((t) => t.id === 'symmetric-crypto')!;

export const SymmetricTool: React.FC = () => {
  const { showToast, layoutMode } = useApp();
  const [algorithm, setAlgorithm] = useState<'AES' | 'DES' | 'TripleDES' | 'RC4'>('AES');
  const [mode, setMode] = useState<'CBC' | 'ECB' | 'CFB' | 'OFB' | 'CTR'>('CBC');
  const [padding, setPadding] = useState<'Pkcs7' | 'ZeroPadding' | 'NoPadding'>('Pkcs7');
  const [secretKey, setSecretKey] = useState('MySuperSecretKey2026!');
  const [iv, setIv] = useState('1234567890123456');

  const [input, setInput] = useState(toolMeta.sampleInput || '');
  const [output, setOutput] = useState('');
  const [error, setError] = useState<string | null>(null);

  const getCryptoMode = () => {
    switch (mode) {
      case 'ECB':
        return CryptoJS.mode.ECB;
      case 'CFB':
        return CryptoJS.mode.CFB;
      case 'OFB':
        return CryptoJS.mode.OFB;
      case 'CTR':
        return CryptoJS.mode.CTR;
      default:
        return CryptoJS.mode.CBC;
    }
  };

  const getCryptoPadding = () => {
    switch (padding) {
      case 'ZeroPadding':
        return CryptoJS.pad.ZeroPadding;
      case 'NoPadding':
        return CryptoJS.pad.NoPadding;
      default:
        return CryptoJS.pad.Pkcs7;
    }
  };

  const handleEncrypt = () => {
    if (!input) {
      showToast('请输入待加密的明文', 'warning');
      return;
    }
    if (!secretKey) {
      showToast('请输入加密密钥', 'warning');
      return;
    }
    try {
      const cfg: any = {
        mode: getCryptoMode(),
        padding: getCryptoPadding(),
      };
      if (mode !== 'ECB' && algorithm !== 'RC4') {
        cfg.iv = CryptoJS.enc.Utf8.parse(iv);
      }

      let encrypted: any;
      if (algorithm === 'AES') {
        encrypted = CryptoJS.AES.encrypt(input, secretKey, cfg);
      } else if (algorithm === 'DES') {
        encrypted = CryptoJS.DES.encrypt(input, secretKey, cfg);
      } else if (algorithm === 'TripleDES') {
        encrypted = CryptoJS.TripleDES.encrypt(input, secretKey, cfg);
      } else if (algorithm === 'RC4') {
        encrypted = CryptoJS.RC4.encrypt(input, secretKey);
      }

      setOutput(encrypted.toString());
      setError(null);
      showToast(`${algorithm} 加密成功`);
    } catch (err: any) {
      setError(err.message || '加密处理失败');
    }
  };

  const handleDecrypt = () => {
    if (!input) {
      showToast('请输入待解密的密文', 'warning');
      return;
    }
    if (!secretKey) {
      showToast('请输入解密密钥', 'warning');
      return;
    }
    try {
      const cfg: any = {
        mode: getCryptoMode(),
        padding: getCryptoPadding(),
      };
      if (mode !== 'ECB' && algorithm !== 'RC4') {
        cfg.iv = CryptoJS.enc.Utf8.parse(iv);
      }

      let decrypted: any;
      if (algorithm === 'AES') {
        decrypted = CryptoJS.AES.decrypt(input, secretKey, cfg);
      } else if (algorithm === 'DES') {
        decrypted = CryptoJS.DES.decrypt(input, secretKey, cfg);
      } else if (algorithm === 'TripleDES') {
        decrypted = CryptoJS.TripleDES.decrypt(input, secretKey, cfg);
      } else if (algorithm === 'RC4') {
        decrypted = CryptoJS.RC4.decrypt(input, secretKey);
      }

      const str = decrypted.toString(CryptoJS.enc.Utf8);
      if (!str) {
        throw new Error('解密结果为空，可能是密钥、IV 或加密模式/填充不匹配');
      }
      setOutput(str);
      setError(null);
      showToast(`${algorithm} 解密成功`);
    } catch (err: any) {
      setError(err.message || '解密失败，密文或密钥不正确');
      showToast('解密失败，请核对密钥与参数', 'error');
    }
  };

  const generateRandomKey = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
    let res = '';
    for (let i = 0; i < 16; i++) {
      res += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setSecretKey(res);
    showToast('已生成 16 位高强度随机密钥');
  };

  const generateRandomIv = () => {
    const chars = '0123456789ABCDEFabcdef';
    let res = '';
    for (let i = 0; i < 16; i++) {
      res += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setIv(res);
    showToast('已生成 16 字节随机初始向量 IV');
  };

  const handleCopy = () => {
    if (!output) return;
    navigator.clipboard.writeText(output);
    showToast('已复制到剪贴板');
  };

  return (
    <ToolLayout
      tool={toolMeta}
      showLayoutToggle={true}
      onClear={() => {
        setInput('');
        setOutput('');
        setError(null);
      }}
      onLoadSample={() => {
        setInput(toolMeta.sampleInput || '');
        setSecretKey('MySuperSecretKey2026!');
        setIv('1234567890123456');
      }}
      statusBar={
        <div className="flex items-center gap-4 flex-wrap">
          <span>算法: {algorithm}</span>
          <span>模式: {mode}</span>
          <span>填充: {padding}</span>
          <span>密钥长度: {secretKey.length} 字符</span>
        </div>
      }
    >
      <div className="flex flex-col h-full gap-4">
        {/* Configuration Bar */}
        <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <label className="block text-slate-500 mb-1 font-medium">对称算法:</label>
              <select
                value={algorithm}
                onChange={(e) => setAlgorithm(e.target.value as any)}
                className="w-full px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none"
              >
                <option value="AES">AES (Rijndael, 推荐)</option>
                <option value="DES">DES (Data Encryption Standard)</option>
                <option value="TripleDES">TripleDES (3DES)</option>
                <option value="RC4">RC4 (Stream Cipher)</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-500 mb-1 font-medium">分组加密模式 (Mode):</label>
              <select
                value={mode}
                onChange={(e) => setMode(e.target.value as any)}
                disabled={algorithm === 'RC4'}
                className="w-full px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none disabled:opacity-50"
              >
                <option value="CBC">CBC (Cipher Block Chaining, 推荐)</option>
                <option value="ECB">ECB (Electronic Codebook, 无IV)</option>
                <option value="CFB">CFB (Cipher Feedback)</option>
                <option value="OFB">OFB (Output Feedback)</option>
                <option value="CTR">CTR (Counter)</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-500 mb-1 font-medium">填充方式 (Padding):</label>
              <select
                value={padding}
                onChange={(e) => setPadding(e.target.value as any)}
                disabled={algorithm === 'RC4'}
                className="w-full px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none disabled:opacity-50"
              >
                <option value="Pkcs7">PKCS7 (标准推荐)</option>
                <option value="ZeroPadding">ZeroPadding (零填充)</option>
                <option value="NoPadding">NoPadding (无填充)</option>
              </select>
            </div>
          </div>

          {/* Key and IV Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-slate-500 font-medium">密钥 (Secret Key):</label>
                <button
                  onClick={generateRandomKey}
                  className="text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
                >
                  <Dices className="w-3 h-3" />
                  <span>随机生成</span>
                </button>
              </div>
              <input
                type="text"
                value={secretKey}
                onChange={(e) => setSecretKey(e.target.value)}
                placeholder="输入加解密密钥..."
                className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            {mode !== 'ECB' && algorithm !== 'RC4' && (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-slate-500 font-medium">初始向量 (IV, 16 字符):</label>
                  <button
                    onClick={generateRandomIv}
                    className="text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
                  >
                    <Dices className="w-3 h-3" />
                    <span>随机生成</span>
                  </button>
                </div>
                <input
                  type="text"
                  value={iv}
                  onChange={(e) => setIv(e.target.value)}
                  placeholder="输入 16 字节 IV..."
                  className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
            )}
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-3 pt-1">
            <button
              onClick={handleEncrypt}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white shadow-xs"
              style={{ backgroundColor: 'var(--primary)' }}
            >
              <Lock className="w-3.5 h-3.5" />
              <span>执行加密 (Encrypt)</span>
            </button>
            <button
              onClick={handleDecrypt}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-100 transition-colors"
            >
              <Unlock className="w-3.5 h-3.5" />
              <span>执行解密 (Decrypt)</span>
            </button>
          </div>
        </div>

        {/* Error prompt */}
        {error && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Editors */}
        <div
          className={`flex-1 grid gap-4 min-h-[360px] ${
            layoutMode === 'split' ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'
          }`}
        >
          <div className="flex flex-col min-h-[220px] sm:min-h-[260px] lg:min-h-0 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs font-semibold text-slate-700 dark:text-slate-200">
              输入内容 (待加密明文 或 待解密 Base64 密文)
            </div>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="在此输入明文或密文..."
              className="flex-1 w-full p-4 font-mono text-xs leading-relaxed bg-transparent resize-none focus:outline-none text-slate-800 dark:text-slate-200"
              spellCheck={false}
            />
          </div>

          <div className="flex flex-col min-h-[220px] sm:min-h-[260px] lg:min-h-0 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-200">运算结果</span>
              <button
                onClick={handleCopy}
                disabled={!output}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 transition-colors"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>复制结果</span>
              </button>
            </div>
            <textarea
              value={output}
              readOnly
              placeholder="运算结果将显示在此..."
              className="flex-1 w-full p-4 font-mono text-xs leading-relaxed bg-slate-50/40 dark:bg-slate-900/60 resize-none focus:outline-none text-slate-800 dark:text-slate-200 select-all"
              spellCheck={false}
            />
          </div>
        </div>
      </div>
    </ToolLayout>
  );
};
