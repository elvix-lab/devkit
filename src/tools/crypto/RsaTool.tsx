import React, { useState } from 'react';
import { ToolLayout } from '../../components/common/ToolLayout';
import { TOOLS_LIST } from '../registry';
import { useApp } from '../../context/AppContext';
import { copyTextToClipboard } from '../../utils/clipboard';
import JSEncrypt from 'jsencrypt';
import {
  KeyRound,
  Lock,
  Unlock,
  Copy,
  RefreshCw,
  AlertCircle,
  PenLine,
  ShieldCheck,
  CheckCircle2,
  XCircle,
} from 'lucide-react';

const toolMeta = TOOLS_LIST.find((t) => t.id === 'rsa-crypto')!;

export const RsaTool: React.FC = () => {
  const { showToast, tr } = useApp();
  const [mode, setMode] = useState<'crypto' | 'sign'>('crypto');
  const [keySize, setKeySize] = useState<number>(1024);
  const [publicKey, setPublicKey] = useState('');
  const [privateKey, setPrivateKey] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const [input, setInput] = useState(toolMeta.sampleInput || '');
  const [output, setOutput] = useState('');
  const [signatureInput, setSignatureInput] = useState('');
  const [verifyResult, setVerifyResult] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);

  const arrayBufferToPem = (buffer: ArrayBuffer, label: string): string => {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    const base64 = btoa(binary);
    const wrapped = base64.match(/.{1,64}/g)?.join('\n') || base64;
    return `-----BEGIN ${label}-----\n${wrapped}\n-----END ${label}-----`;
  };

  const handleGenerateKeys = async () => {
    setIsGenerating(true);
    setError(null);
    setVerifyResult(null);
    showToast(tr(`Generating ${keySize}-bit RSA key pair locally...`, `正在本地生成 ${keySize} 位 RSA 密钥对，请稍候...`, `${keySize}ビット RSA 鍵ペアを生成中...`), 'info');

    // Prefer native async Web Crypto API so 2048-bit keygen never blocks the UI thread
    if (typeof window !== 'undefined' && window.crypto?.subtle) {
      try {
        const keyPair = await window.crypto.subtle.generateKey(
          {
            name: 'RSA-OAEP',
            modulusLength: keySize,
            publicExponent: new Uint8Array([1, 0, 1]),
            hash: 'SHA-256',
          },
          true,
          ['encrypt', 'decrypt']
        );
        const [spki, pkcs8] = await Promise.all([
          window.crypto.subtle.exportKey('spki', keyPair.publicKey),
          window.crypto.subtle.exportKey('pkcs8', keyPair.privateKey),
        ]);
        setPublicKey(arrayBufferToPem(spki, 'PUBLIC KEY'));
        setPrivateKey(arrayBufferToPem(pkcs8, 'PRIVATE KEY'));
        setIsGenerating(false);
        showToast(tr(`Generated ${keySize}-bit RSA key pair`, `已生成 ${keySize} 位 RSA 公私钥对`, `${keySize}ビット RSA 鍵ペアを生成しました`));
        return;
      } catch (err: any) {
        console.warn('Web Crypto keygen failed, falling back to JSEncrypt:', err);
      }
    }

    setTimeout(() => {
      try {
        const crypt = new JSEncrypt({ default_key_size: String(keySize) });
        crypt.getKey(() => {
          const pub = crypt.getPublicKey();
          const priv = crypt.getPrivateKey();
          setPublicKey(pub);
          setPrivateKey(priv);
          setIsGenerating(false);
          showToast(tr(`Generated ${keySize}-bit RSA key pair`, `已生成 ${keySize} 位 RSA 公私钥对`, `${keySize}ビット RSA 鍵ペアを生成しました`));
        });
      } catch (err: any) {
        setIsGenerating(false);
        setError(tr(`Key generation failed: ${err.message}`, `密钥对生成失败: ${err.message}`, `鍵ペアの生成に失敗しました: ${err.message}`));
      }
    }, 50);
  };

  const handleEncrypt = () => {
    if (!publicKey.trim()) {
      showToast(tr('Please enter or generate an RSA public key first', '请先填写或生成 RSA 公钥', '先に RSA 公開鍵を入力または生成してください'), 'warning');
      return;
    }
    if (!input.trim()) {
      showToast(tr('Please enter plaintext to encrypt', '请输入待加密的明文', '暗号化する平文を入力してください'), 'warning');
      return;
    }
    try {
      const encrypt = new JSEncrypt();
      encrypt.setPublicKey(publicKey);
      const res = encrypt.encrypt(input);
      if (!res) {
        throw new Error(tr('Encryption failed. Check public key format or payload length.', '加密失败，请检查公钥格式或待加密明文长度是否超出 RSA 限制', '暗号化に失敗しました。公開鍵の形式や平文の長さを確認してください'));
      }
      setOutput(res);
      setError(null);
      showToast(tr('RSA encryption succeeded', 'RSA 公钥加密成功', 'RSA 公開鍵で暗号化しました'));
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleDecrypt = () => {
    if (!privateKey.trim()) {
      showToast(tr('Please enter or generate an RSA private key first', '请先填写或生成 RSA 私钥', '先に RSA 秘密鍵を入力または生成してください'), 'warning');
      return;
    }
    if (!input.trim()) {
      showToast(tr('Please enter Base64 ciphertext to decrypt', '请输入待解密的 Base64 密文', '復号する Base64 暗号文を入力してください'), 'warning');
      return;
    }
    try {
      const decrypt = new JSEncrypt();
      decrypt.setPrivateKey(privateKey);
      const res = decrypt.decrypt(input);
      if (!res) {
        throw new Error(tr('Decryption failed. Key mismatch or corrupted ciphertext.', '解密失败，私钥与密文不匹配或密文已被篡改', '復号に失敗しました。秘密鍵が一致しないか暗号文が破損しています'));
      }
      setOutput(res);
      setError(null);
      showToast(tr('RSA decryption succeeded', 'RSA 私钥解密成功', 'RSA 秘密鍵で復号しました'));
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleSign = () => {
    if (!privateKey.trim()) {
      showToast(tr('Please enter or generate an RSA private key first', '请先填写或生成 RSA 私钥', '先に RSA 秘密鍵を入力または生成してください'), 'warning');
      return;
    }
    if (!input.trim()) {
      showToast(tr('Please enter text to sign', '请输入需要签名的原始文本', '署名する原文を入力してください'), 'warning');
      return;
    }
    try {
      const signer = new JSEncrypt();
      signer.setPrivateKey(privateKey);
      const sig = signer.signSha256(input);
      if (!sig) {
        throw new Error(tr('Signing failed. Check private key format.', '签名失败，请检查私钥格式是否正确', '署名に失敗しました。秘密鍵の形式を確認してください'));
      }
      setSignatureInput(sig);
      setVerifyResult(null);
      setError(null);
      showToast(tr('RSA-SHA256 signature generated', 'RSA-SHA256 私钥签名成功', 'RSA-SHA256 署名を生成しました'));
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleVerify = () => {
    if (!publicKey.trim()) {
      showToast(tr('Please enter or generate an RSA public key first', '请先填写或生成 RSA 公钥', '先に RSA 公開鍵を入力または生成してください'), 'warning');
      return;
    }
    if (!input.trim()) {
      showToast(tr('Please enter the original text to verify', '请输入待验签的原始文本', '検証する原文を入力してください'), 'warning');
      return;
    }
    if (!signatureInput.trim()) {
      showToast(tr('Please enter or generate a Base64 signature', '请输入或生成 Base64 签名值', 'Base64 署名を入力または生成してください'), 'warning');
      return;
    }
    try {
      const verifier = new JSEncrypt();
      verifier.setPublicKey(publicKey);
      const ok = verifier.verifySha256(input, signatureInput.trim());
      setVerifyResult(ok);
      setError(null);
      showToast(
        ok
          ? tr('Signature verified: content is authentic', '验签通过：签名有效且原文未被篡改', '検証成功：署名は有効で改ざんされていません')
          : tr('Verification failed: signature mismatch', '验签失败：签名不匹配或原文已被修改', '検証失敗：署名が一致しないか原文が変更されています'),
        ok ? 'success' : 'error'
      );
    } catch (err: any) {
      setVerifyResult(false);
      setError(err.message || tr('Verification error', '验签异常', '検証エラー'));
    }
  };

  const handleCopy = async (text: string, label: string) => {
    if (!text) return;
    const ok = await copyTextToClipboard(text);
    if (ok) showToast(tr(`Copied ${label}`, `已复制 ${label}`, `${label}をコピーしました`));
  };

  return (
    <ToolLayout
      tool={toolMeta}
      onClear={() => {
        setInput('');
        setOutput('');
        setSignatureInput('');
        setVerifyResult(null);
        setError(null);
      }}
      onLoadSample={() => {
        setInput(toolMeta.sampleInput || '');
        setVerifyResult(null);
      }}
      statusBar={
        <div className="flex items-center gap-4 flex-wrap">
          <span>{tr('Key size:', 'RSA 密钥长度:', '鍵長:')} {keySize} bit</span>
          <span>{tr('Public key:', '公钥:', '公開鍵:')} {publicKey ? tr('Loaded', '已配置', '設定済み') : tr('Empty', '未加载', '未設定')}</span>
          <span>{tr('Private key:', '私钥:', '秘密鍵:')} {privateKey ? tr('Loaded', '已配置', '設定済み') : tr('Empty', '未加载', '未設定')}</span>
          <span>{tr('Mode:', '工作模式:', 'モード:')} {mode === 'crypto' ? tr('Encrypt / Decrypt', '公钥加密 / 私钥解密', '暗号化 / 復号') : tr('SHA-256 Sign / Verify', 'SHA-256 签名 / 验签', 'SHA-256 署名 / 検証')}</span>
        </div>
      }
    >
      <div className="flex flex-col h-full gap-4">
        {/* Key Generator Top Section */}
        <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap text-xs">
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4" style={{ color: 'var(--primary)' }} />
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                {tr('RSA Key Pair Generator (Local)', 'RSA 密钥对生成器（本地生成）', 'RSA 鍵ペア生成器（ローカル）')}
              </span>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-slate-500">{tr('Key size:', '密钥长度:', '鍵長:')}</span>
              <div className="inline-flex rounded-lg p-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                {[1024, 2048].map((size) => (
                  <button
                    key={size}
                    onClick={() => setKeySize(size)}
                    className={`px-2.5 py-1 rounded-md transition-colors ${
                      keySize === size
                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white font-medium shadow-xs'
                        : 'text-slate-500'
                    }`}
                  >
                    {size} bit {size === 1024 ? tr('(Fast)', '(快速)', '(高速)') : tr('(Strong)', '(高强)', '(高強度)')}
                  </button>
                ))}
              </div>

              <button
                onClick={handleGenerateKeys}
                disabled={isGenerating}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-white font-semibold transition-opacity disabled:opacity-50 cursor-pointer"
                style={{ backgroundColor: 'var(--primary)' }}
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
                <span>{isGenerating ? tr('Generating...', '生成中...', '生成中...') : tr('Generate key pair', '生成密钥对', '鍵ペアを生成')}</span>
              </button>
            </div>
          </div>

          {/* Key pair PEM preview boxes */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="flex flex-col border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden bg-slate-50/50 dark:bg-slate-800/30">
              <div className="flex items-center justify-between px-3 py-1.5 border-b border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-800/60">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  {tr('Public Key (Encrypt / Verify)', '公钥（用于加密 / 验签）', '公開鍵（暗号化 / 検証）')}
                </span>
                <button
                  onClick={() => handleCopy(publicKey, tr('public key', '公钥', '公開鍵'))}
                  disabled={!publicKey}
                  className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 disabled:opacity-40"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
              <textarea
                value={publicKey}
                onChange={(e) => setPublicKey(e.target.value)}
                placeholder={tr('Generate above or paste -----BEGIN PUBLIC KEY-----...', '点击上方生成，或粘贴 -----BEGIN PUBLIC KEY-----...', '上で生成するか -----BEGIN PUBLIC KEY----- を貼り付け...')}
                className="w-full h-24 p-2.5 font-mono text-[11px] leading-relaxed bg-transparent resize-none focus:outline-none text-slate-800 dark:text-slate-200"
                spellCheck={false}
              />
            </div>

            <div className="flex flex-col border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden bg-slate-50/50 dark:bg-slate-800/30">
              <div className="flex items-center justify-between px-3 py-1.5 border-b border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-800/60">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  {tr('Private Key (Decrypt / Sign)', '私钥（用于解密 / 签名）', '秘密鍵（復号 / 署名）')}
                </span>
                <button
                  onClick={() => handleCopy(privateKey, tr('private key', '私钥', '秘密鍵'))}
                  disabled={!privateKey}
                  className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 disabled:opacity-40"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
              <textarea
                value={privateKey}
                onChange={(e) => setPrivateKey(e.target.value)}
                placeholder={tr('Generate above or paste -----BEGIN PRIVATE KEY-----...', '点击上方生成，或粘贴 -----BEGIN RSA PRIVATE KEY-----...', '上で生成するか -----BEGIN PRIVATE KEY----- を貼り付け...')}
                className="w-full h-24 p-2.5 font-mono text-[11px] leading-relaxed bg-transparent resize-none focus:outline-none text-slate-800 dark:text-slate-200"
                spellCheck={false}
              />
            </div>
          </div>
        </div>

        {/* Mode Switch & Actions */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="inline-flex rounded-xl p-1 bg-slate-200/70 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs">
            <button
              onClick={() => {
                setMode('crypto');
                setError(null);
              }}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-[transform,background-color,border-color,color,box-shadow,opacity] cursor-pointer ${
                mode === 'crypto'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              {tr('Encrypt / Decrypt', '加解密', '暗号化 / 復号')}
            </button>
            <button
              onClick={() => {
                setMode('sign');
                setError(null);
              }}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-[transform,background-color,border-color,color,box-shadow,opacity] cursor-pointer ${
                mode === 'sign'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              {tr('Sign & Verify (SHA-256)', '签名与验签 (SHA-256)', '署名・検証 (SHA-256)')}
            </button>
          </div>

          {mode === 'crypto' ? (
            <div className="flex items-center gap-2.5 flex-wrap">
              <button
                onClick={handleEncrypt}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white shadow-xs cursor-pointer"
                style={{ backgroundColor: 'var(--primary)' }}
              >
                <Lock className="w-3.5 h-3.5" />
                <span>{tr('Encrypt', '公钥加密', '公開鍵で暗号化')}</span>
              </button>
              <button
                onClick={handleDecrypt}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-100 transition-colors cursor-pointer"
              >
                <Unlock className="w-3.5 h-3.5" />
                <span>{tr('Decrypt', '私钥解密', '秘密鍵で復号')}</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2.5 flex-wrap">
              <button
                onClick={handleSign}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white shadow-xs cursor-pointer"
                style={{ backgroundColor: 'var(--primary)' }}
              >
                <PenLine className="w-3.5 h-3.5" />
                <span>{tr('Sign', '私钥签名', '秘密鍵で署名')}</span>
              </button>
              <button
                onClick={handleVerify}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-100 transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{tr('Verify', '公钥验签', '公開鍵で検証')}</span>
              </button>
            </div>
          )}
        </div>

        {/* Error message */}
        {error && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Input & Output / Signature Panels */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1">
          <div className="flex flex-col bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs font-semibold text-slate-700 dark:text-slate-200">
              {mode === 'crypto'
                ? tr('Input (Plaintext or Base64 Ciphertext)', '输入内容（明文或 Base64 密文）', '入力（平文または Base64 暗号文）')
                : tr('Original Text (to Sign or Verify)', '原始文本（待签名或待验签原文）', '原文（署名または検証対象）')}
            </div>
            <textarea
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                if (mode === 'sign') setVerifyResult(null);
              }}
              placeholder={
                mode === 'crypto'
                  ? tr('Enter plaintext or RSA ciphertext...', '在此输入明文字符串或 RSA 密文...', '平文または RSA 暗号文を入力...')
                  : tr('Enter payload text to sign or verify...', '在此输入待签名的原文或载荷内容...', '署名または検証するテキストを入力...')
              }
              className="flex-1 w-full p-4 font-mono text-xs leading-relaxed bg-transparent resize-none focus:outline-none text-slate-800 dark:text-slate-200 min-h-[180px]"
              spellCheck={false}
            />
          </div>

          {mode === 'crypto' ? (
            <div className="flex flex-col bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-200">{tr('RSA Output', 'RSA 运算结果', 'RSA 結果')}</span>
                <button
                  onClick={() => handleCopy(output, tr('result', '运算结果', '結果'))}
                  disabled={!output}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{tr('Copy', '复制', 'コピー')}</span>
                </button>
              </div>
              <textarea
                value={output}
                readOnly
                placeholder={tr('RSA result will appear here...', 'RSA 加解密结果将在此呈现...', 'RSA の結果がここに表示されます...')}
                className="flex-1 w-full p-4 font-mono text-xs leading-relaxed bg-slate-50/40 dark:bg-slate-900/60 resize-none focus:outline-none text-slate-800 dark:text-slate-200 select-all min-h-[180px]"
                spellCheck={false}
              />
            </div>
          ) : (
            <div className="flex flex-col bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    {tr('Base64 Signature (RSA-SHA256)', 'Base64 数字签名 (RSA-SHA256)', 'Base64 署名 (RSA-SHA256)')}
                  </span>
                  {verifyResult !== null && (
                    <span
                      className={`inline-flex items-center gap-1 font-semibold ${
                        verifyResult ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {verifyResult ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" /> {tr('Valid', '验签通过', '検証OK')}
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3.5 h-3.5" /> {tr('Invalid', '验签失败', '検証NG')}
                        </>
                      )}
                    </span>
                  )}
                </div>
                <button
                  onClick={() => handleCopy(signatureInput, tr('Base64 signature', 'Base64 签名', 'Base64 署名'))}
                  disabled={!signatureInput}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{tr('Copy', '复制', 'コピー')}</span>
                </button>
              </div>
              <textarea
                value={signatureInput}
                onChange={(e) => {
                  setSignatureInput(e.target.value);
                  setVerifyResult(null);
                }}
                placeholder={tr('Click "Sign" to generate a Base64 signature, or paste one here to verify...', '点击「私钥签名」自动生成 Base64 签名，或在此粘贴已有签名后点击「公钥验签」...', '「秘密鍵で署名」で生成するか、既存の署名を貼り付けて検証...')}
                className="flex-1 w-full p-4 font-mono text-xs leading-relaxed bg-slate-50/40 dark:bg-slate-900/60 resize-none focus:outline-none text-slate-800 dark:text-slate-200 min-h-[180px]"
                spellCheck={false}
              />
            </div>
          )}
        </div>
      </div>
    </ToolLayout>
  );
};
