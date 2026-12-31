import{o as e}from"./rolldown-runtime-C0FnF6B9.js";import{t}from"./ToolLayout-BDd_MIJz.js";import{t as n}from"./copy-DU01s__S.js";import{H as r,L as i,R as a,Tt as o,ft as s,vt as c,z as l}from"./index-pNa7X4HG.js";import{t as u}from"./clipboard-DEWCiPRO.js";var d=e(o(),1),f=a(),p=l.find(e=>e.id===`curl-to-code`||e.id===`curl-converter`);function m(e){let t=e.replace(/\\\r?\n/g,` `).trim(),n=[],r=``,i=!1,a=!1,o=!1;for(let e=0;e<t.length;e++){let s=t[e];if(i){s===`'`?i=!1:r+=s,o=!0;continue}if(a){if(s===`\\`&&e+1<t.length){let n=t[e+1];n===`"`||n===`\\`||n===`$`||n==="`"?(r+=n,e++):n===`n`?(r+=`
`,e++):r+=s}else s===`"`?a=!1:r+=s;o=!0;continue}if(s===`$`&&t[e+1]===`'`){i=!0,o=!0,e++;continue}if(s===`'`){i=!0,o=!0;continue}if(s===`"`){a=!0,o=!0;continue}if(s===`\\`&&e+1<t.length){r+=t[e+1],e++,o=!0;continue}if(/\s/.test(s)){o&&=(n.push(r),r=``,!1);continue}r+=s,o=!0}return o&&n.push(r),n}function h(e){let t=e.trim();if(!t||!t.startsWith(`{`)&&!t.startsWith(`[`))return{isJson:!1,value:null};try{return{isJson:!0,value:JSON.parse(t)}}catch{return{isJson:!1,value:null}}}var g=()=>{let{showToast:e,tr:a}=i(),[o,l]=(0,d.useState)(p.sampleInput||`curl -X POST 'https://api.example.com/v2/orders' \\
  -H 'Content-Type: application/json' \\
  -H 'Authorization: Bearer my_secret_token_123' \\
  -d '{"order_id": "ORD-2026-99", "amount": 199.99, "currency": "USD"}'`),[g,_]=(0,d.useState)(`fetch`),[v,y]=(0,d.useState)(!1),b=(0,d.useMemo)(()=>{let e=m(o);if(e.length===0||e[0].toLowerCase()!==`curl`)return null;let t=``,n=``,r={},i=[];for(let a=1;a<e.length;a++){let o=e[a];if(o===`-X`||o===`--request`)a+1<e.length&&(t=e[++a].toUpperCase());else if(o.startsWith(`-X`)&&o.length>2)t=o.slice(2).toUpperCase();else if(o===`-H`||o===`--header`){if(a+1<e.length){let t=e[++a],n=t.indexOf(`:`);if(n>-1){let e=t.slice(0,n).trim(),i=t.slice(n+1).trim();e&&(r[e]=i)}}}else if(o===`-d`||o===`--data`||o===`--data-raw`||o===`--data-binary`||o===`--data-urlencode`)a+1<e.length&&i.push(e[++a]);else if(o===`-u`||o===`--user`){if(a+1<e.length){let t=e[++a];try{let e=new TextEncoder().encode(t),n=Array.from(e,e=>String.fromCharCode(e)).join(``);r.Authorization=`Basic ${btoa(n)}`}catch{r.Authorization=`Basic <base64(${t})>`}}}else o===`-A`||o===`--user-agent`?a+1<e.length&&(r[`User-Agent`]=e[++a]):o===`--url`?a+1<e.length&&(n=e[++a]):!o.startsWith(`-`)&&!n&&(/^https?:\/\//i.test(o)||o.includes(`.`))&&(n=o)}let a=i.join(`&`);return t||=a?`POST`:`GET`,{url:n,method:t,headers:r,data:a}},[o]),x=(0,d.useMemo)(()=>{if(!b||!b.url)return a(`// Enter a valid curl command with a target URL...`,`// 请输入合法的 curl 命令（需包含目标 URL）...`,`// 対象 URL を含む有効な curl コマンドを入力してください...`);let{url:e,method:t,headers:n,data:r}=b,i=h(r),o=Object.keys(n).length>0,s=e=>e.replace(/\\/g,`\\\\`).replace(/"/g,`\\"`).replace(/\n/g,`\\n`),c=e=>e.replace(/\\/g,`\\\\`).replace(/'/g,`\\'`);if(g===`fetch`){let a=r?i.isJson?`\n  body: JSON.stringify(${JSON.stringify(i.value,null,2).replace(/\n/g,`
  `)}),`:`\n  body: ${JSON.stringify(r)},`:``;return`const response = await fetch(${JSON.stringify(e)}, {
  method: ${JSON.stringify(t)},${o?`\n  headers: ${JSON.stringify(n,null,2).replace(/\n/g,`
  `)},`:``}${a}
});
const result = await response.json();
console.log(result);`}if(g===`axios`){let a=r?i.isJson?`\n  data: ${JSON.stringify(i.value,null,2).replace(/\n/g,`
  `)},`:`\n  data: ${JSON.stringify(r)},`:``;return`import axios from 'axios';

const { data } = await axios({
  method: '${t.toLowerCase()}',
  url: ${JSON.stringify(e)},${o?`\n  headers: ${JSON.stringify(n,null,2).replace(/\n/g,`
  `)},`:``}${a}
});
console.log(data);`}if(g===`python`){let a=o?`headers = ${JSON.stringify(n,null,4)}`:`headers = {}`,s=r?i.isJson?`payload = ${JSON.stringify(i.value,null,4)}`:`payload = ${JSON.stringify(r)}`:``;return`import requests

url = ${JSON.stringify(e)}
${a}${s?`\n${s}`:``}

response = requests.request(
    "${t}",
    url,
    headers=headers,${r?i.isJson?`
    json=payload,`:`
    data=payload,`:``}
)

print(response.status_code)
print(response.text)`}if(g===`java`){let i=Object.entries(n).map(([e,t])=>`            .header("${s(e)}", "${s(t)}")`).join(`
`),a=r?`HttpRequest.BodyPublishers.ofString("${s(r)}")`:`HttpRequest.BodyPublishers.noBody()`;return`import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

public class Main {
    public static void main(String[] args) throws Exception {
        HttpClient client = HttpClient.newHttpClient();

        HttpRequest request = HttpRequest.newBuilder()
            .uri(URI.create("${s(e)}"))
            .method("${t}", ${a})${i?`\n${i}`:``}
            .build();

        HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
        System.out.println("Status Code: " + response.statusCode());
        System.out.println("Response Body: " + response.body());
    }
}`}if(g===`go`){let i=Object.entries(n).map(([e,t])=>`\treq.Header.Add("${s(e)}", "${s(t)}")`).join(`
`),a=r?`strings.NewReader("${s(r)}")`:`nil`;return`package main

import (
\t"fmt"
\t"io"
\t"net/http"${r?`
	"strings"`:``}
)

func main() {
\turl := "${s(e)}"
\tmethod := "${t}"

\treq, err := http.NewRequest(method, url, ${a})
\tif err != nil {
\t\tpanic(err)
\t}
${i?`\n${i}\n`:``}
\tclient := &http.Client{}
\tres, err := client.Do(req)
\tif err != nil {
\t\tpanic(err)
\t}
\tdefer res.Body.Close()

\tbody, _ := io.ReadAll(res.Body)
\tfmt.Println(string(body))
}`}if(g===`cpp`){let i=Object.entries(n).map(([e,t])=>`            {"${s(e)}", "${s(t)}"},`).join(`
`);return`#include <iostream>
#include <cpr/cpr.h>

int main() {
    cpr::Response r = cpr::${t===`POST`?`Post`:t===`PUT`?`Put`:t===`DELETE`?`Delete`:t===`PATCH`?`Patch`:`Get`}(
        cpr::Url{"${s(e)}"}${o?`,\n        cpr::Header{\n${i}\n        }`:``}${r?`,\n        cpr::Body{"${s(r)}"}`:``}
    );

    std::cout << "Status Code: " << r.status_code << std::endl;
    std::cout << "Response Body: " << r.text << std::endl;

    return 0;
}`}if(g===`rust`){let i=Object.entries(n).map(([e,t])=>`    headers.insert("${s(e)}", "${s(t)}".parse()?);`).join(`
`),a=t.toLowerCase();return`use reqwest::header::HeaderMap;

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let client = reqwest::Client::new();
${o?`\n    let mut headers = HeaderMap::new();\n${i}\n`:``}
    let response = client
        .${a}("${s(e)}")${o?`
        .headers(headers)`:``}${r?`\n        .body(r#"${r}"#)`:``}
        .send()
        .await?;

    println!("Status Code: {}", response.status());
    let body = response.text().await?;
    println!("Response Body: {}", body);

    Ok(())
}`}if(g===`php`){let i=Object.entries(n).map(([e,t])=>`    '${c(e)}: ${c(t)}',`).join(`
`);return`<?php
$curl = curl_init();

curl_setopt_array($curl, array(
  CURLOPT_URL => '${c(e)}',
  CURLOPT_RETURNTRANSFER => true,
  CURLOPT_CUSTOMREQUEST => '${t}',${r?`\n  CURLOPT_POSTFIELDS => '${c(r)}',`:``}${o?`\n  CURLOPT_HTTPHEADER => array(\n${i}\n  ),`:``}
));

$response = curl_exec($curl);
curl_close($curl);
echo $response;`}return``},[b,g,a]);return(0,f.jsx)(t,{tool:p,onClear:()=>l(``),onLoadSample:()=>l(p.sampleInput||``),statusBar:(0,f.jsxs)(`div`,{className:`flex items-center gap-4 flex-wrap`,children:[(0,f.jsxs)(`span`,{children:[a(`Method:`,`请求方法:`,`メソッド:`),` `,b?.method||`GET`]}),(0,f.jsxs)(`span`,{children:[a(`Headers:`,`请求头:`,`ヘッダー:`),` `,b?Object.keys(b.headers).length:0]}),(0,f.jsxs)(`span`,{children:[a(`Target:`,`目标语言:`,`出力言語:`),` `,g.toUpperCase()]}),(0,f.jsxs)(`span`,{className:`truncate max-w-md`,children:[`URL: `,b?.url||a(`Not detected`,`未解析到`,`未検出`)]})]}),children:(0,f.jsxs)(`div`,{className:`flex flex-col h-full gap-4`,children:[(0,f.jsxs)(`div`,{className:`flex items-center justify-between p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex-wrap gap-2`,children:[(0,f.jsx)(`div`,{className:`flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs overflow-x-auto max-w-full`,children:[{id:`fetch`,label:`JS (Fetch)`},{id:`axios`,label:`JS (Axios)`},{id:`python`,label:`Python`},{id:`java`,label:`Java (HttpClient)`},{id:`go`,label:`Go (net/http)`},{id:`cpp`,label:`C++ (cpr)`},{id:`rust`,label:`Rust (reqwest)`},{id:`php`,label:`PHP`}].map(e=>(0,f.jsx)(`button`,{onClick:()=>_(e.id),className:`px-3 py-1.5 rounded-md font-medium transition-[transform,background-color,border-color,color,box-shadow,opacity] whitespace-nowrap cursor-pointer ${g===e.id?`bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs font-semibold`:`text-slate-500 hover:text-slate-800 dark:hover:text-slate-200`}`,children:e.label},e.id))}),(0,f.jsxs)(`button`,{onClick:async()=>{await u(x)&&(y(!0),e(a(`Copied ${g.toUpperCase()} code`,`已复制 ${g.toUpperCase()} 代码`,`${g.toUpperCase()} コードをコピーしました`)),setTimeout(()=>y(!1),2e3))},className:`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white shadow-xs hover:opacity-90 active:scale-95 transition-[transform,background-color,border-color,color,box-shadow,opacity] cursor-pointer shrink-0`,style:{backgroundColor:`var(--primary)`},children:[v?(0,f.jsx)(c,{className:`w-3.5 h-3.5`}):(0,f.jsx)(n,{className:`w-3.5 h-3.5`}),(0,f.jsx)(`span`,{children:v?a(`Copied`,`已复制代码`,`コピー済み`):a(`Copy code`,`复制代码`,`コードをコピー`)})]})]}),(0,f.jsxs)(`div`,{className:`grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1 min-h-0`,children:[(0,f.jsxs)(`div`,{className:`flex flex-col min-h-[260px] md:min-h-0 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden`,children:[(0,f.jsx)(`div`,{className:`flex items-center justify-between px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs shrink-0`,children:(0,f.jsxs)(`span`,{className:`font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5`,children:[(0,f.jsx)(r,{className:`w-3.5 h-3.5`,style:{color:`var(--primary)`}}),(0,f.jsx)(`span`,{children:a(`cURL Input`,`输入 cURL 命令`,`cURL コマンド入力`)})]})}),(0,f.jsx)(`textarea`,{value:o,onChange:e=>l(e.target.value),placeholder:a(`Paste a curl command copied from browser DevTools...`,`在此粘贴从浏览器 DevTools 复制的 curl 命令...`,`ブラウザの DevTools からコピーした curl コマンドを貼り付け...`),className:`flex-1 w-full p-4 font-mono text-xs leading-relaxed bg-transparent resize-none focus:outline-none text-slate-800 dark:text-slate-200 min-h-[220px]`,spellCheck:!1})]}),(0,f.jsxs)(`div`,{className:`flex flex-col min-h-[260px] md:min-h-0 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden`,children:[(0,f.jsx)(`div`,{className:`flex items-center justify-between px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs shrink-0`,children:(0,f.jsxs)(`span`,{className:`font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5`,children:[(0,f.jsx)(s,{className:`w-3.5 h-3.5 text-sky-500`}),(0,f.jsx)(`span`,{children:a(`Generated Code (${g.toUpperCase()})`,`生成的代码 (${g.toUpperCase()})`,`生成コード (${g.toUpperCase()})`)})]})}),(0,f.jsx)(`pre`,{className:`flex-1 w-full p-4 font-mono text-xs leading-relaxed bg-slate-50/40 dark:bg-slate-900/60 overflow-x-auto text-slate-800 dark:text-slate-200 select-all min-h-[220px]`,children:x})]})]})]})})};export{g as CurlTool};