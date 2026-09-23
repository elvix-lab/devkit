import type { Plugin } from 'vite';
import fs from 'fs';
import path from 'path';

export interface ChangelogItem {
  version: string;
  date: string;
  title: string;
  items: string[];
  rawMarkdown: string;
}

export interface VersionData {
  version: string;
  buildTime: number;
  releaseDate: string;
  title: string;
  changelog: string[];
  history: ChangelogItem[];
}

/**
 * 比较两个语义版本号 (如 1.0.2 与 1.0.1)
 */
function compareSemver(v1: string, v2: string): number {
  const clean1 = v1.replace(/^v/, '');
  const clean2 = v2.replace(/^v/, '');
  const parts1 = clean1.split('.').map(Number);
  const parts2 = clean2.split('.').map(Number);
  for (let i = 0; i < Math.max(parts1.length, parts2.length); i++) {
    const n1 = parts1[i] || 0;
    const n2 = parts2[i] || 0;
    if (n1 !== n2) return n2 - n1; // 倒序排列 (最新的在前)
  }
  return 0;
}

/**
 * 解析单个 changelog markdown 文件
 */
function parseChangelogFile(filePath: string): ChangelogItem | null {
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    const lines = content.split('\n');
    let version = '';
    let date = '';
    let title = '';
    const items: string[] = [];

    for (const line of lines) {
      const trimmed = line.trim();
      // 匹配 # v1.0.2 (2026-09-23)
      if (trimmed.startsWith('# ')) {
        const headerMatch = trimmed.match(/#\s+v?([\d.]+)(?:\s+\((.*?)\))?/);
        if (headerMatch) {
          version = headerMatch[1];
          date = headerMatch[2] || '';
        }
      } else if (trimmed.startsWith('### ')) {
        if (!title) {
          title = trimmed.replace(/^###\s+/, '').trim();
        }
      } else if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        const itemText = trimmed.replace(/^[-*]\s+/, '').replace(/\*\*(.*?)\*\*/g, '$1').trim();
        if (itemText) items.push(itemText);
      }
    }

    if (!version) {
      const baseName = path.basename(filePath, '.md');
      version = baseName.replace(/^v/, '');
    }

    return {
      version,
      date: date || new Date().toISOString().split('T')[0],
      title: title || `v${version} 更新发布`,
      items,
      rawMarkdown: content,
    };
  } catch (err) {
    console.error(`[versionPlugin] 解析 ${filePath} 失败:`, err);
    return null;
  }
}

/**
 * 扫描 changelogs 目录并汇总所有版本的变更日志
 */
function loadAllChangelogs(): ChangelogItem[] {
  const changelogsDir = path.resolve(process.cwd(), 'changelogs');
  if (!fs.existsSync(changelogsDir)) {
    return [];
  }

  const files = fs.readdirSync(changelogsDir).filter((f) => f.endsWith('.md'));
  const changelogs: ChangelogItem[] = [];

  for (const file of files) {
    const item = parseChangelogFile(path.join(changelogsDir, file));
    if (item) changelogs.push(item);
  }

  changelogs.sort((a, b) => compareSemver(a.version, b.version));
  return changelogs;
}

/**
 * 将各个独立版本 markdown 汇总输出为根目录的 CHANGELOG.md (保持业界标准)
 */
function generateMasterChangelogFile(changelogs: ChangelogItem[]) {
  const masterPath = path.resolve(process.cwd(), 'CHANGELOG.md');
  let masterContent = `# DevKit 变更历史与发布清单 (Changelog)\n\n`;
  masterContent += `> 本文件由构建脚本依据 \`/changelogs/v*.md\` 自动合并生成，遵循 [Keep a Changelog](https://keepachangelog.com/) 规范。\n\n---\n\n`;

  for (const entry of changelogs) {
    masterContent += `${entry.rawMarkdown.trim()}\n\n---\n\n`;
  }

  fs.writeFileSync(masterPath, masterContent, 'utf-8');
}

/**
 * 自定义 Vite 插件：构建时在 public 目录写入 version.json
 * 用于客户端版本比对与实时升级检测，并自动汇总历史清单
 */
export function createVersionFilePlugin(): Plugin {
  return {
    name: 'create-version-file',
    buildStart() {
      const pkgPath = path.resolve(process.cwd(), 'package.json');
      let version = '1.0.2';
      try {
        if (fs.existsSync(pkgPath)) {
          const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf-8'));
          if (pkg.version) version = pkg.version;
        }
      } catch {
        // use default version
      }

      // 1. 加载所有独立的 changelog 文件
      const changelogs = loadAllChangelogs();

      // 2. 自动汇总至根目录 CHANGELOG.md
      if (changelogs.length > 0) {
        generateMasterChangelogFile(changelogs);
      }

      // 3. 获取当前版本最新变更日志
      const latestChangelog = changelogs.find((c) => c.version === version) || changelogs[0];

      const versionData: VersionData = {
        version: process.env.npm_package_version || version,
        buildTime: Date.now(),
        releaseDate: latestChangelog?.date || new Date().toISOString().split('T')[0],
        title: latestChangelog?.title || `v${version} 升级发布`,
        changelog: latestChangelog?.items || ['性能优化与稳定性提升'],
        history: changelogs,
      };

      const publicDir = path.resolve(process.cwd(), 'public');
      if (!fs.existsSync(publicDir)) {
        fs.mkdirSync(publicDir, { recursive: true });
      }

      // 写入 public/version.json 供前端运行时通过 HTTP 获取比对
      fs.writeFileSync(
        path.resolve(publicDir, 'version.json'),
        JSON.stringify(versionData, null, 2),
        'utf-8'
      );
    },
  };
}
