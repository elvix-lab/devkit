import type { Plugin } from 'vite';
import fs from 'fs';
import path from 'path';
import type { ChangelogItem, VersionData } from '../../src/types';

function compareSemver(v1: string, v2: string): number {
  const clean1 = v1.replace(/^v/, '');
  const clean2 = v2.replace(/^v/, '');
  const parts1 = clean1.split('.').map(Number);
  const parts2 = clean2.split('.').map(Number);
  for (let i = 0; i < Math.max(parts1.length, parts2.length); i++) {
    const n1 = parts1[i] || 0;
    const n2 = parts2[i] || 0;
    if (n1 !== n2) return n2 - n1;
  }
  return 0;
}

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

function buildVersionData(): VersionData {
  const pkgPath = path.resolve(process.cwd(), 'package.json');
  let version = '1.1.0';
  try {
    if (fs.existsSync(pkgPath)) {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf-8'));
      if (pkg.version) version = pkg.version;
    }
  } catch {
    // use default version
  }

  const changelogs = loadAllChangelogs();
  const latestChangelog = changelogs.find((c) => c.version === version) || changelogs[0];

  return {
    version,
    buildTime: Date.now(),
    releaseDate: latestChangelog?.date || new Date().toISOString().split('T')[0],
    title: latestChangelog?.title || `v${version} 升级发布`,
    changelog: latestChangelog?.items || ['性能优化与稳定性提升'],
    history: changelogs,
  };
}

/**
 * Vite plugin serving /version.json virtually in dev and emitting version.json + .nojekyll
 * into the build output directory (docs/) without mutating tracked source files on disk.
 */
export function createVersionFilePlugin(): Plugin {
  return {
    name: 'create-version-file',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const reqPath = req.url?.split('?')[0];
        if (reqPath === '/version.json') {
          const payload = JSON.stringify(buildVersionData(), null, 2);
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store');
          res.end(payload);
          return;
        }
        next();
      });
    },
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'version.json',
        source: JSON.stringify(buildVersionData(), null, 2),
      });
      this.emitFile({
        type: 'asset',
        fileName: '.nojekyll',
        source: '',
      });
    },
  };
}
