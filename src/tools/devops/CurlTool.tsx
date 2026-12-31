import React, { useState, useMemo } from 'react';
import { ToolLayout } from '../../components/common/ToolLayout';
import { TOOLS_LIST } from '../registry';
import { useApp } from '../../context/AppContext';
import { copyTextToClipboard } from '../../utils/clipboard';
import { Copy, Terminal, Code2, Check } from 'lucide-react';

const toolMeta = TOOLS_LIST.find((t) => t.id === 'curl-to-code' || t.id === 'curl-converter')!;

type Language = 'fetch' | 'axios' | 'python' | 'java' | 'go' | 'cpp' | 'rust' | 'php';

/**
 * Shell-aware tokenizer for cURL commands handling single/double quotes,
 * backslash escapes, line continuations, and $'...' ANSI-C quoting.
 */
function tokenizeShellCommand(input: string): string[] {
  const normalized = input.replace(/\\\r?\n/g, ' ').trim();
  const tokens: string[] = [];
  let current = '';
  let inSingle = false;
  let inDouble = false;
  let hasToken = false;

  for (let i = 0; i < normalized.length; i++) {
    const ch = normalized[i];

    if (inSingle) {
      if (ch === "'") {
        inSingle = false;
      } else {
        current += ch;
      }
      hasToken = true;
      continue;
    }

    if (inDouble) {
      if (ch === '\\' && i + 1 < normalized.length) {
        const next = normalized[i + 1];
        if (next === '"' || next === '\\' || next === '$' || next === '`') {
          current += next;
          i++;
        } else if (next === 'n') {
          current += '\n';
          i++;
        } else {
          current += ch;
        }
      } else if (ch === '"') {
        inDouble = false;
      } else {
        current += ch;
      }
      hasToken = true;
      continue;
    }

    if (ch === '$' && normalized[i + 1] === "'") {
      inSingle = true;
      hasToken = true;
      i++;
      continue;
    }

    if (ch === "'") {
      inSingle = true;
      hasToken = true;
      continue;
    }

    if (ch === '"') {
      inDouble = true;
      hasToken = true;
      continue;
    }

    if (ch === '\\' && i + 1 < normalized.length) {
      current += normalized[i + 1];
      i++;
      hasToken = true;
      continue;
    }

    if (/\s/.test(ch)) {
      if (hasToken) {
        tokens.push(current);
        current = '';
        hasToken = false;
      }
      continue;
    }

    current += ch;
    hasToken = true;
  }

  if (hasToken) {
    tokens.push(current);
  }

  return tokens;
}

function tryParseJson(str: string): { isJson: boolean; value: unknown } {
  const trimmed = str.trim();
  if (!trimmed || (!trimmed.startsWith('{') && !trimmed.startsWith('['))) {
    return { isJson: false, value: null };
  }
  try {
    return { isJson: true, value: JSON.parse(trimmed) };
  } catch {
    return { isJson: false, value: null };
  }
}

export const CurlTool: React.FC = () => {
  const { showToast, tr } = useApp();
  const [curlInput, setCurlInput] = useState(
    toolMeta.sampleInput ||
      `curl -X POST 'https://api.example.com/v2/orders' \\\n  -H 'Content-Type: application/json' \\\n  -H 'Authorization: Bearer my_secret_token_123' \\\n  -d '{"order_id": "ORD-2026-99", "amount": 199.99, "currency": "USD"}'`
  );
  const [targetLang, setTargetLang] = useState<Language>('fetch');
  const [copied, setCopied] = useState(false);

  const parsedCurl = useMemo(() => {
    const tokens = tokenizeShellCommand(curlInput);
    if (tokens.length === 0 || tokens[0].toLowerCase() !== 'curl') return null;

    let method = '';
    let url = '';
    const headers: Record<string, string> = {};
    const dataParts: string[] = [];

    for (let i = 1; i < tokens.length; i++) {
      const token = tokens[i];

      if (token === '-X' || token === '--request') {
        if (i + 1 < tokens.length) {
          method = tokens[++i].toUpperCase();
        }
      } else if (token.startsWith('-X') && token.length > 2) {
        method = token.slice(2).toUpperCase();
      } else if (token === '-H' || token === '--header') {
        if (i + 1 < tokens.length) {
          const headerVal = tokens[++i];
          const colonIdx = headerVal.indexOf(':');
          if (colonIdx > -1) {
            const k = headerVal.slice(0, colonIdx).trim();
            const v = headerVal.slice(colonIdx + 1).trim();
            if (k) headers[k] = v;
          }
        }
      } else if (
        token === '-d' ||
        token === '--data' ||
        token === '--data-raw' ||
        token === '--data-binary' ||
        token === '--data-urlencode'
      ) {
        if (i + 1 < tokens.length) {
          dataParts.push(tokens[++i]);
        }
      } else if (token === '-u' || token === '--user') {
        if (i + 1 < tokens.length) {
          const creds = tokens[++i];
          try {
            const bytes = new TextEncoder().encode(creds);
            const binary = Array.from(bytes, (b) => String.fromCharCode(b)).join('');
            headers['Authorization'] = `Basic ${btoa(binary)}`;
          } catch {
            headers['Authorization'] = `Basic <base64(${creds})>`;
          }
        }
      } else if (token === '-A' || token === '--user-agent') {
        if (i + 1 < tokens.length) {
          headers['User-Agent'] = tokens[++i];
        }
      } else if (token === '--url') {
        if (i + 1 < tokens.length) {
          url = tokens[++i];
        }
      } else if (!token.startsWith('-') && !url) {
        if (/^https?:\/\//i.test(token) || token.includes('.')) {
          url = token;
        }
      }
    }

    const data = dataParts.join('&');
    if (!method) {
      method = data ? 'POST' : 'GET';
    }

    return { url, method, headers, data };
  }, [curlInput]);

  const generatedCode = useMemo(() => {
    if (!parsedCurl || !parsedCurl.url) {
      return tr(
        '// Enter a valid curl command with a target URL...',
        '// 请输入合法的 curl 命令（需包含目标 URL）...',
        '// 対象 URL を含む有効な curl コマンドを入力してください...'
      );
    }

    const { url, method, headers, data } = parsedCurl;
    const jsonCheck = tryParseJson(data);
    const hasHeaders = Object.keys(headers).length > 0;
    const escDouble = (s: string) => s.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n');
    const escSingle = (s: string) => s.replace(/\\/g, '\\\\').replace(/'/g, "\\'");

    if (targetLang === 'fetch') {
      const bodyLine = data
        ? jsonCheck.isJson
          ? `\n  body: JSON.stringify(${JSON.stringify(jsonCheck.value, null, 2).replace(/\n/g, '\n  ')}),`
          : `\n  body: ${JSON.stringify(data)},`
        : '';

      return `const response = await fetch(${JSON.stringify(url)}, {
  method: ${JSON.stringify(method)},${
        hasHeaders ? `\n  headers: ${JSON.stringify(headers, null, 2).replace(/\n/g, '\n  ')},` : ''
      }${bodyLine}
});
const result = await response.json();
console.log(result);`;
    }

    if (targetLang === 'axios') {
      const dataLine = data
        ? jsonCheck.isJson
          ? `\n  data: ${JSON.stringify(jsonCheck.value, null, 2).replace(/\n/g, '\n  ')},`
          : `\n  data: ${JSON.stringify(data)},`
        : '';

      return `import axios from 'axios';

const { data } = await axios({
  method: '${method.toLowerCase()}',
  url: ${JSON.stringify(url)},${
        hasHeaders ? `\n  headers: ${JSON.stringify(headers, null, 2).replace(/\n/g, '\n  ')},` : ''
      }${dataLine}
});
console.log(data);`;
    }

    if (targetLang === 'python') {
      const pyHeaders = hasHeaders
        ? `headers = ${JSON.stringify(headers, null, 4)}`
        : 'headers = {}';
      const pyPayload = data
        ? jsonCheck.isJson
          ? `payload = ${JSON.stringify(jsonCheck.value, null, 4)}`
          : `payload = ${JSON.stringify(data)}`
        : '';

      return `import requests

url = ${JSON.stringify(url)}
${pyHeaders}${pyPayload ? `\n${pyPayload}` : ''}

response = requests.request(
    "${method}",
    url,
    headers=headers,${data ? (jsonCheck.isJson ? '\n    json=payload,' : '\n    data=payload,') : ''}
)

print(response.status_code)
print(response.text)`;
    }

    if (targetLang === 'java') {
      const headerLines = Object.entries(headers)
        .map(([k, v]) => `            .header("${escDouble(k)}", "${escDouble(v)}")`)
        .join('\n');

      const bodyPublisher = data
        ? `HttpRequest.BodyPublishers.ofString("${escDouble(data)}")`
        : 'HttpRequest.BodyPublishers.noBody()';

      return `import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

public class Main {
    public static void main(String[] args) throws Exception {
        HttpClient client = HttpClient.newHttpClient();

        HttpRequest request = HttpRequest.newBuilder()
            .uri(URI.create("${escDouble(url)}"))
            .method("${method}", ${bodyPublisher})${headerLines ? `\n${headerLines}` : ''}
            .build();

        HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
        System.out.println("Status Code: " + response.statusCode());
        System.out.println("Response Body: " + response.body());
    }
}`;
    }

    if (targetLang === 'go') {
      const headerAdds = Object.entries(headers)
        .map(([k, v]) => `\treq.Header.Add("${escDouble(k)}", "${escDouble(v)}")`)
        .join('\n');
      const goBodyExpr = data
        ? `strings.NewReader("${escDouble(data)}")`
        : 'nil';

      return `package main

import (
\t"fmt"
\t"io"
\t"net/http"${data ? '\n\t"strings"' : ''}
)

func main() {
\turl := "${escDouble(url)}"
\tmethod := "${method}"

\treq, err := http.NewRequest(method, url, ${goBodyExpr})
\tif err != nil {
\t\tpanic(err)
\t}
${headerAdds ? `\n${headerAdds}\n` : ''}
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

    if (targetLang === 'cpp') {
      const headerLines = Object.entries(headers)
        .map(([k, v]) => `            {"${escDouble(k)}", "${escDouble(v)}"},`)
        .join('\n');

      const methodCap =
        method === 'POST'
          ? 'Post'
          : method === 'PUT'
          ? 'Put'
          : method === 'DELETE'
          ? 'Delete'
          : method === 'PATCH'
          ? 'Patch'
          : 'Get';

      return `#include <iostream>
#include <cpr/cpr.h>

int main() {
    cpr::Response r = cpr::${methodCap}(
        cpr::Url{"${escDouble(url)}"}${
          hasHeaders ? `,\n        cpr::Header{\n${headerLines}\n        }` : ''
        }${data ? `,\n        cpr::Body{"${escDouble(data)}"}` : ''}
    );

    std::cout << "Status Code: " << r.status_code << std::endl;
    std::cout << "Response Body: " << r.text << std::endl;

    return 0;
}`;
    }

    if (targetLang === 'rust') {
      const headerLines = Object.entries(headers)
        .map(([k, v]) => `    headers.insert("${escDouble(k)}", "${escDouble(v)}".parse()?);`)
        .join('\n');

      const methodLower = method.toLowerCase();

      return `use reqwest::header::HeaderMap;

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let client = reqwest::Client::new();
${
  hasHeaders
    ? `\n    let mut headers = HeaderMap::new();\n${headerLines}\n`
    : ''
}
    let response = client
        .${methodLower}("${escDouble(url)}")${hasHeaders ? '\n        .headers(headers)' : ''}${
        data ? `\n        .body(r#"${data}"#)` : ''
      }
        .send()
        .await?;

    println!("Status Code: {}", response.status());
    let body = response.text().await?;
    println!("Response Body: {}", body);

    Ok(())
}`;
    }

    if (targetLang === 'php') {
      const phpHeaders = Object.entries(headers)
        .map(([k, v]) => `    '${escSingle(k)}: ${escSingle(v)}',`)
        .join('\n');

      return `<?php
$curl = curl_init();

curl_setopt_array($curl, array(
  CURLOPT_URL => '${escSingle(url)}',
  CURLOPT_RETURNTRANSFER => true,
  CURLOPT_CUSTOMREQUEST => '${method}',${
        data ? `\n  CURLOPT_POSTFIELDS => '${escSingle(data)}',` : ''
      }${
        hasHeaders ? `\n  CURLOPT_HTTPHEADER => array(\n${phpHeaders}\n  ),` : ''
      }
));

$response = curl_exec($curl);
curl_close($curl);
echo $response;`;
    }

    return '';
  }, [parsedCurl, targetLang, tr]);

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(generatedCode);
    if (ok) {
      setCopied(true);
      showToast(tr(`Copied ${targetLang.toUpperCase()} code`, `已复制 ${targetLang.toUpperCase()} 代码`, `${targetLang.toUpperCase()} コードをコピーしました`));
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const languagesList: { id: Language; label: string }[] = [
    { id: 'fetch', label: 'JS (Fetch)' },
    { id: 'axios', label: 'JS (Axios)' },
    { id: 'python', label: 'Python' },
    { id: 'java', label: 'Java (HttpClient)' },
    { id: 'go', label: 'Go (net/http)' },
    { id: 'cpp', label: 'C++ (cpr)' },
    { id: 'rust', label: 'Rust (reqwest)' },
    { id: 'php', label: 'PHP' },
  ];

  return (
    <ToolLayout
      tool={toolMeta}
      onClear={() => setCurlInput('')}
      onLoadSample={() => setCurlInput(toolMeta.sampleInput || '')}
      statusBar={
        <div className="flex items-center gap-4 flex-wrap">
          <span>{tr('Method:', '请求方法:', 'メソッド:')} {parsedCurl?.method || 'GET'}</span>
          <span>{tr('Headers:', '请求头:', 'ヘッダー:')} {parsedCurl ? Object.keys(parsedCurl.headers).length : 0}</span>
          <span>{tr('Target:', '目标语言:', '出力言語:')} {targetLang.toUpperCase()}</span>
          <span className="truncate max-w-md">URL: {parsedCurl?.url || tr('Not detected', '未解析到', '未検出')}</span>
        </div>
      }
    >
      <div className="flex flex-col h-full gap-4">
        {/* Languages Tabs */}
        <div className="flex items-center justify-between p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex-wrap gap-2">
          <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs overflow-x-auto max-w-full">
            {languagesList.map((lang) => (
              <button
                key={lang.id}
                onClick={() => setTargetLang(lang.id)}
                className={`px-3 py-1.5 rounded-md font-medium transition-[transform,background-color,border-color,color,box-shadow,opacity] whitespace-nowrap cursor-pointer ${
                  targetLang === lang.id
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs font-semibold'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                {lang.label}
              </button>
            ))}
          </div>

          <button
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white shadow-xs hover:opacity-90 active:scale-95 transition-[transform,background-color,border-color,color,box-shadow,opacity] cursor-pointer shrink-0"
            style={{ backgroundColor: 'var(--primary)' }}
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? tr('Copied', '已复制代码', 'コピー済み') : tr('Copy code', '复制代码', 'コードをコピー')}</span>
          </button>
        </div>

        {/* Dual Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1 min-h-0">
          {/* Curl input */}
          <div className="flex flex-col min-h-[260px] md:min-h-0 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs shrink-0">
              <span className="font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5" style={{ color: 'var(--primary)' }} />
                <span>{tr('cURL Input', '输入 cURL 命令', 'cURL コマンド入力')}</span>
              </span>
            </div>
            <textarea
              value={curlInput}
              onChange={(e) => setCurlInput(e.target.value)}
              placeholder={tr('Paste a curl command copied from browser DevTools...', '在此粘贴从浏览器 DevTools 复制的 curl 命令...', 'ブラウザの DevTools からコピーした curl コマンドを貼り付け...')}
              className="flex-1 w-full p-4 font-mono text-xs leading-relaxed bg-transparent resize-none focus:outline-none text-slate-800 dark:text-slate-200 min-h-[220px]"
              spellCheck={false}
            />
          </div>

          {/* Generated code */}
          <div className="flex flex-col min-h-[260px] md:min-h-0 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs shrink-0">
              <span className="font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                <Code2 className="w-3.5 h-3.5 text-sky-500" />
                <span>{tr(`Generated Code (${targetLang.toUpperCase()})`, `生成的代码 (${targetLang.toUpperCase()})`, `生成コード (${targetLang.toUpperCase()})`)}</span>
              </span>
            </div>
            <pre className="flex-1 w-full p-4 font-mono text-xs leading-relaxed bg-slate-50/40 dark:bg-slate-900/60 overflow-x-auto text-slate-800 dark:text-slate-200 select-all min-h-[220px]">
              {generatedCode}
            </pre>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
};
