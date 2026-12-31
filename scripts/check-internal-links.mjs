// 게시글 마크다운의 내부 링크가 실제 게시글·페이지와 일치하는지 검사합니다.
// npm run build 앞에서 자동 실행되며, 깨진 링크가 있으면 빌드를 멈춥니다.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CATEGORY_SLUGS, SITE } from '../src/config.ts';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const POSTS = join(ROOT, 'src/content/posts');
const PAGES = join(ROOT, 'src/pages');
const PUBLIC = join(ROOT, 'public');

const listFiles = (dir) =>
  existsSync(dir)
    ? readdirSync(dir, { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile())
        .map((entry) => join(entry.parentPath, entry.name).slice(dir.length + 1).replaceAll('\\', '/'))
    : [];

// 밑줄(_)로 시작하는 파일은 발행되지 않으므로 제외합니다.
const posts = listFiles(POSTS)
  .filter((file) => /\.mdx?$/.test(file) && !file.split('/').pop().startsWith('_'))
  .map((file) => {
    const text = readFileSync(join(POSTS, file), 'utf8').replaceAll('\r\n', '\n');
    const frontmatter = text.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
    return { file, text, draft: /^draft:\s*true\b/m.test(frontmatter) };
  });

const routes = new Set(['/', '/sitemap-index.xml']);
// 초안(draft)은 배포되지 않으므로, 초안으로 가는 링크도 깨진 링크로 봅니다.
for (const { file, draft } of posts) {
  if (!draft) routes.add(`/posts/${file.replace(/\.mdx?$/, '')}`);
}
for (const slug of CATEGORY_SLUGS) routes.add(`/category/${slug}`);
for (const file of listFiles(PUBLIC)) routes.add(`/${file}`);
for (const file of listFiles(PAGES)) {
  if (file.includes('[')) continue; // 동적 라우트(posts, category)는 위에서 직접 등록했습니다.
  const route = `/${file.replace(/\.(astro|mdx?|[jt]s)$/, '')}`;
  routes.add(route.replace(/\/index$/, '') || '/');
}

// 코드와 주석은 같은 길이의 공백으로 바꿔 줄 번호를 유지합니다.
const blank = (match) => match.replace(/[^\n]/g, ' ');
const stripCode = (text) =>
  text
    .replace(/^(`{3,}|~{3,})[\s\S]*?^\1/gm, blank)
    .replace(/<!--[\s\S]*?-->/g, blank)
    .replace(/`[^`\n]+`/g, blank);

const LINK_PATTERNS = [
  /\]\(\s*<?([^)\s>]+)/g, // [글자](/경로)
  /^\s*\[[^\]]+\]:\s*<?([^\s>]+)/gm, // [이름]: /경로
  /\b(?:href|src)\s*=\s*\{?["']([^"']+)["']/g, // <a href="/경로">
];

const toInternalPath = (url) => {
  const local = url === SITE.url || url.startsWith(`${SITE.url}/`) ? url.slice(SITE.url.length) || '/' : url;
  if (!local.startsWith('/') || local.startsWith('//')) return null;
  const path = local.split(/[?#]/)[0];
  try {
    return decodeURI(path);
  } catch {
    return path;
  }
};

let checked = 0;
const broken = [];
for (const { file, text } of posts) {
  const body = stripCode(text);
  for (const pattern of LINK_PATTERNS) {
    for (const match of body.matchAll(pattern)) {
      const path = toInternalPath(match[1]);
      if (path === null) continue;
      checked += 1;
      if (!routes.has(path)) {
        const line = body.slice(0, match.index + match[0].length).split('\n').length;
        broken.push(`  src/content/posts/${file}:${line} → ${match[1]}`);
      }
    }
  }
}

if (broken.length > 0) {
  console.error(`✗ 깨진 내부 링크 ${broken.length}건\n${broken.join('\n')}`);
  console.error('실제 게시글 파일명(슬러그)과 src/pages 경로를 확인해 주세요. 주소 끝에는 슬래시를 붙이지 않습니다.');
  process.exit(1);
}
console.log(`✓ 내부 링크 검사 통과: 게시글 ${posts.length}개, 링크 ${checked}건`);
