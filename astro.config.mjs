import { defineConfig } from 'astro/config';

// GitHub Pages 專案網址為 https://<帳號>.github.io/<repo>/，
// 部署時由 workflow 傳入 SITE_URL 與 BASE_PATH；本機開發用預設值。
export default defineConfig({
  site: process.env.SITE_URL || 'http://localhost:4321',
  base: process.env.BASE_PATH || '/',
  trailingSlash: 'ignore',
});
