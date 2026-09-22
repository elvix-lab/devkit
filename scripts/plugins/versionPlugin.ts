import type { Plugin } from 'vite';
import fs from 'fs';
import path from 'path';

export interface VersionData {
  version: string;
  buildTime: number;
}

/**
 * 自定义 Vite 插件：构建时在 public 目录写入 version.json
 * 用于客户端版本比对与实时升级检测
 */
export function createVersionFilePlugin(): Plugin {
  return {
    name: 'create-version-file',
    buildStart() {
      const pkgPath = path.resolve(process.cwd(), 'package.json');
      let version = '1.0.1';
      try {
        if (fs.existsSync(pkgPath)) {
          const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf-8'));
          if (pkg.version) version = pkg.version;
        }
      } catch {
        // use default version
      }

      const versionData: VersionData = {
        version: process.env.npm_package_version || version,
        buildTime: Date.now(),
      };

      const publicDir = path.resolve(process.cwd(), 'public');
      if (!fs.existsSync(publicDir)) {
        fs.mkdirSync(publicDir, { recursive: true });
      }

      fs.writeFileSync(
        path.resolve(publicDir, 'version.json'),
        JSON.stringify(versionData, null, 2),
        'utf-8'
      );
    },
  };
}
