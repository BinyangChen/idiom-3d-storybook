import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// 部署沙箱通过 PORT 环境变量注入端口（通常 3000），本地开发默认 5173。
const port = Number(process.env.PORT) || 5173;

// GitHub Pages 项目站点在 https://<user>.github.io/<repo>/ 子路径下，需要对应 base；
// 本地与 WorkBuddy 部署在根路径下，保持默认 '/'，两者互不干扰。
const isGitHubPages = process.env.GITHUB_PAGES === 'true';
const base = isGitHubPages ? '/idiom-3d-storybook/' : '/';

export default defineConfig({
  base,
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port,
    strictPort: true,
    allowedHosts: true,
    headers: {
      'Cache-Control': 'no-store',
    },
  },
  preview: {
    host: '0.0.0.0',
    port,
    strictPort: true,
    allowedHosts: true,
  },
});
