import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { SITE } from './src/config.ts';

export default defineConfig({
  site: SITE.url,
  // Cloudflare Pages는 about.html을 /about 주소로 제공합니다.
  // 두 설정을 함께 써야 주소 끝에 슬래시가 붙는 리다이렉트가 생기지 않습니다.
  trailingSlash: 'never',
  build: { format: 'file' },
  prefetch: true,
  integrations: [mdx(), sitemap()],
  vite: { plugins: [tailwindcss()] },
});
