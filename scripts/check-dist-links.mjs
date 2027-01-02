// 빌드 결과물(dist/**/*.html)의 모든 내부 링크가 실제 파일로 이어지는지 검사합니다.
// 마크다운 검사(check-internal-links.mjs)가 보지 못하는 관련 글·메뉴 등 컴포넌트 링크와 앵커(#)까지 확인합니다.
// npm run build 마지막에 자동 실행되며, 깨진 링크가 있으면 빌드를 실패로 끝냅니다.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE } from '../src/config.ts';

const DIST = fileURLToPath(new URL('../dist', import.meta.url));

const files = existsSync(DIST)
  ? readdirSync(DIST, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => join(entry.parentPath, entry.name).slice(DIST.length + 1).replaceAll('\\', '/'))
  : [];
const htmlFiles = files.filter((file) => file.endsWith('.html'));
if (htmlFiles.length === 0) {
  console.error('✗ dist/에 HTML이 없습니다. npm run build를 먼저 실행해 주세요.');
  process.exit(1);
}

// Cloudflare Pages는 about.html을 /about, index.html을 / 주소로 제공합니다.
const toRoute = (file) => `/${file.replace(/\.html$/, '').replace(/(^|\/)index$/, '')}`;
const routes = new Map(files.map((file) => [file.endsWith('.html') ? toRoute(file) : `/${file}`, file]));

const decode = (text) => {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
};
const unescape = (text) =>
  text
    .replace(/&#(x?)([\da-f]+);/gi, (_, hex, code) => String.fromCodePoint(parseInt(code, hex ? 16 : 10)))
    .replaceAll('&quot;', '"')
    .replaceAll('&amp;', '&');

const pages = new Map(
  htmlFiles.map((file) => {
    const html = readFileSync(join(DIST, file), 'utf8')
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/(<script\b[^>]*>)[\s\S]*?<\/script>/gi, '$1');
    const ids = new Set([...html.matchAll(/\sid=(?:"([^"]*)"|'([^']*)')/g)].map((m) => unescape(m[1] ?? m[2])));
    return [file, { html, ids }];
  }),
);

const origin = new URL(SITE.url).origin;
let checked = 0;
const broken = new Set();
for (const [file, { html }] of pages) {
  const base = new URL(toRoute(file), origin);
  for (const match of html.matchAll(/<a\b[^>]*?\shref=(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/gi)) {
    const href = unescape(match[1] ?? match[2] ?? match[3]);
    const url = URL.canParse(href, base) ? new URL(href, base) : null;
    if (url?.origin !== origin) continue;
    checked += 1;
    const target = routes.get(decode(url.pathname));
    const id = decode(url.hash.slice(1));
    if (!target) broken.add(`  dist/${file} → ${decode(href)} (페이지 없음)`);
    else if (id && pages.has(target) && !pages.get(target).ids.has(id)) {
      broken.add(`  dist/${file} → ${decode(href)} (앵커 없음)`);
    }
  }
}

if (broken.size > 0) {
  console.error(`✗ 빌드 결과물의 깨진 내부 링크 ${broken.size}건\n${[...broken].join('\n')}`);
  process.exit(1);
}
console.log(`✓ 빌드 결과물 링크 검사 통과: HTML ${htmlFiles.length}개, 내부 링크 ${checked}건`);
