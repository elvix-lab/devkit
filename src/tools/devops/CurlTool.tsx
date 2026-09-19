import React, { useState, useMemo } from 'react';
import { ToolLayout } from '../../components/common/ToolLayout';
import { TOOLS_LIST } from '../registry';
import { useApp } from '../../context/AppContext';
import { Copy, Terminal, Code2 } from 'lucide-react';

const toolMeta =
  TOOLS_LIST.find((t) => t.id === 'curl-to-code' || t.id === 'curl-converter') || {
    id: 'curl-to-code',
    categoryId: 'devops',
    name: 'cURL 转多语言请求代码',
    nameEn: 'cURL Command to Code',
    description: '解析标准 cURL 命令，一键转为 JavaScript Fetch、Axios、Python Requests、Go net/http',
    keywords: ['curl', 'fetch', 'axios', 'python', 'requests'],
    icon: Terminal,
    sampleInput: `curl -X POST 'https://api.example.com/v2/orders' \\
  -H 'Content-Type: application/json' \\
  -H 'Authorization: Bearer my_secret_token_123' \\
  -d '{"order_id": "ORD-2026-99", "amount": 199.99, "currency": "USD"}'`,
  };

type Language = 'fetch' | 'axios' | 'python' | 'go' | 'php';

export const CurlTool: React.FC = () => {
  const { showToast } = useApp();
  const [curlInput, setCurlInput] = useState(
    toolMeta.sampleInput ||
      `curl 'https://api.github.com/user/repos' \\\n  -H 'Authorization: Bearer ghp_token123' \\\n  -H 'Content-Type: application/json' \\\n  --data-raw '{"name":"devtools-hub","private":true}'`
  );
  const [targetLang, setTargetLang] = useState<Language>('fetch');

  // Simple cURL parser
  const parsedCurl = useMemo(() => {
    let raw = curlInput.replace(/\\\n/g, ' ').replace(/\n/g, ' ').trim();
    if (!raw.startsWith('curl')) return null;

    let method = 'GET';
    let url = '';
    const headers: Record<string, string> = {};
    let data = '';

    // Extract URL
    const urlMatch = raw.match(/curl\s+(?:-[A-Za-z-]+\s+)*['"]?([^'"]+)['"]?/);
    // More accurate url regex
    const tokens = raw.split(/\s+/);
    for (let i = 1; i < tokens.length; i++) {
      const token = tokens[i];
      if (token === '-X' || token === '--request') {
        method = tokens[i + 1] ? tokens[i + 1].replace(/['"]/g, '') : 'GET';
        i++;
      } else if (token === '-H' || token === '--header') {
        // Collect full header string inside quotes
        const rest = raw.slice(raw.indexOf(token) + token.length).trim();
        const hMatch = rest.match(/^['"]([^'"]+)['"]/);
        if (hMatch) {
          const colonIdx = hMatch[1].indexOf(':');
          if (colonIdx > -1) {
            const k = hMatch[1].slice(0, colonIdx).trim();
            const v = hMatch[1].slice(colonIdx + 1).trim();
            headers[k] = v;
          }
        }
      } else if (
        token === '-d' ||
        token === '--data' ||
        token === '--data-raw' ||
        token === '--data-binary'
      ) {
        method = method === 'GET' ? 'POST' : method;
        const rest = raw.slice(raw.indexOf(token) + token.length).trim();
        const dMatch = rest.match(/^['"]([^'"]+)['"]/);
        if (dMatch) {
          data = dMatch[1];
        }
      } else if (
        (token.startsWith('http://') || token.startsWith('https://') || token.startsWith("'http")) &&
        !url
      ) {
        url = token.replace(/['"]/g, '');
      }
    }

    if (!url) {
      const anyUrl = raw.match(/https?:\/\/[^\s'"]+/);
      if (anyUrl) url = anyUrl[0];
    }

    return { url, method, headers, data };
  }, [curlInput]);

  // Code Generators
  const generatedCode = useMemo(() => {
    if (!parsedCurl || !parsedCurl.url) {
      return '// 请输入合法的 curl 命令...';
    }

    const { url, method, headers, data } = parsedCurl;

    if (targetLang === 'fetch') {
      const options: any = { method };
      if (Object.keys(headers).length > 0) options.headers = headers;
      if (data) options.body = data;

      return `const response = await fetch("${url}", {
  method: "${method}",
  headers: ${JSON.stringify(headers, null, 4).replace(/\n/g, '\n  ')},${
        data ? `\n  body: JSON.stringify(${data}),` : ''
      }
});
const data = await response.json();
console.log(data);`;
    }

    if (targetLang === 'axios') {
      return `import axios from 'axios';

const { data } = await axios({
  method: '${method.toLowerCase()}',
  url: '${url}',
  headers: ${JSON.stringify(headers, null, 2)},${data ? `\n  data: ${data},` : ''}
});
console.log(data);`;
    }

    if (targetLang === 'python') {
      const pyHeaders = Object.keys(headers).length
        ? `headers = ${JSON.stringify(headers, null, 4)}`
        : 'headers = {}';
      const pyData = data ? `payload = ${data}` : 'payload = None';

      return `import requests
import json

url = "${url}"
${pyHeaders}
${pyData}

response = requests.request(
    "${method}",
    url,
    headers=headers,
    ${data ? 'json=payload' : ''}
)

print(response.status_code)
print(response.json())`;
    }

    if (targetLang === 'go') {
      return `package main

import (
\t"fmt"
\t"io"
\t"net/http"
\t"strings"
)

func main() {
\turl := "${url}"
\tmethod := "${method}"

\t${data ? `payload := strings.NewReader(\`${data}\`)\n\treq, err := http.NewRequest(method, url, payload)` : `req, err := http.NewRequest(method, url, nil)`}
\tif err != nil {
\t\tpanic(err)
\t}

${Object.entries(headers)
  .map(([k, v]) => `\treq.Header.Add("${k}", "${v}")`)
  .join('\n')}

\tclient := &http.Client{}
\tres, err := client.Do(req)
\tif err != nil {
\t\tpanic(err)
\t}
\tdefer res.Body.Close()

\tbody, _ := io.ReadAll(res.Body)
\tfmt.Println(string(body))
}`;
    }

    if (targetLang === 'php') {
      return `<?php
$curl = curl_init();

curl_setopt_array($curl, array(
  CURLOPT_URL => '${url}',
  CURLOPT_RETURNTRANSFER => true,
  CURLOPT_CUSTOMREQUEST => '${method}',
  ${data ? `CURLOPT_POSTFIELDS => '${data}',` : ''}
  CURLOPT_HTTPHEADER => array(
${Object.entries(headers)
  .map(([k, v]) => `    '${k}: ${v}',`)
  .join('\n')}
  ),
));

$response = curl_exec($curl);
curl_close($curl);
echo $response;`;
    }

    return '';
  }, [parsedCurl, targetLang]);

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedCode);
    showToast(`已复制 ${targetLang.toUpperCase()} 代码`);
  };

  return (
    <ToolLayout
      tool={toolMeta}
      onClear={() => setCurlInput('')}
      onLoadSample={() =>
        setCurlInput(
          toolMeta.sampleInput ||
            `curl 'https://api.github.com/user/repos' \\\n  -H 'Authorization: Bearer token123' \\\n  -H 'Content-Type: application/json' \\\n  --data-raw '{"name":"devtools","private":true}'`
        )
      }
      statusBar={
        <div className="flex items-center gap-4 flex-wrap">
          <span>解析方法: {parsedCurl?.method || 'GET'}</span>
          <span>目标语言: {targetLang.toUpperCase()}</span>
          <span>请求 URL: {parsedCurl?.url || '未解析到'}</span>
        </div>
      }
    >
      <div className="flex flex-col h-full gap-4">
        {/* Languages Tabs */}
        <div className="flex items-center justify-between p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex-wrap gap-2">
          <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs">
            {(
              [
                { id: 'fetch', label: 'JavaScript (Fetch)' },
                { id: 'axios', label: 'JavaScript (Axios)' },
                { id: 'python', label: 'Python (Requests)' },
                { id: 'go', label: 'Go (net/http)' },
                { id: 'php', label: 'PHP (cURL)' },
              ] as const
            ).map((lang) => (
              <button
                key={lang.id}
                onClick={() => setTargetLang(lang.id)}
                className={`px-3 py-1.5 rounded-md font-medium transition-all ${
                  targetLang === lang.id
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                {lang.label}
              </button>
            ))}
          </div>

          <button
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white shadow-xs"
            style={{ backgroundColor: 'var(--primary)' }}
          >
            <Copy className="w-3.5 h-3.5" />
            <span>复制代码</span>
          </button>
        </div>

        {/* Dual Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1">
          {/* Curl input */}
          <div className="flex flex-col bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5 text-emerald-500" />
                <span>输入 cURL 命令 (例如从 Chrome DevTools 复制)</span>
              </span>
            </div>
            <textarea
              value={curlInput}
              onChange={(e) => setCurlInput(e.target.value)}
              placeholder="在此粘贴 curl 命令..."
              className="flex-1 w-full p-4 font-mono text-xs leading-relaxed bg-transparent resize-none focus:outline-none text-slate-800 dark:text-slate-200 min-h-[300px]"
              spellCheck={false}
            />
          </div>

          {/* Generated code */}
          <div className="flex flex-col bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                <Code2 className="w-3.5 h-3.5 text-purple-500" />
                <span>生成的代码 ({targetLang.toUpperCase()})</span>
              </span>
            </div>
            <pre className="flex-1 w-full p-4 font-mono text-xs leading-relaxed bg-slate-50/40 dark:bg-slate-900/60 overflow-x-auto text-slate-800 dark:text-slate-200 select-all min-h-[300px]">
              {generatedCode}
            </pre>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
};
