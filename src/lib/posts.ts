import { getCollection, type CollectionEntry } from 'astro:content';

/** 발행된 글을 최신순으로 가져옵니다. */
export async function getPosts() {
  const posts = await getCollection('posts', ({ data }) => import.meta.env.DEV || !data.draft);
  return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

/** 현재 글을 뺀 관련 글. 같은 카테고리의 최신 글을 먼저 채우고, 모자라면 다른 카테고리에서 채웁니다. */
export async function getRelatedPosts(current: CollectionEntry<'posts'>, limit = 3) {
  const others = (await getPosts()).filter(({ id }) => id !== current.id);
  const isSame = ({ data }: CollectionEntry<'posts'>) => data.category === current.data.category;
  return [...others.filter(isSame), ...others.filter((post) => !isSame(post))].slice(0, limit);
}

// frontmatter의 날짜는 UTC 자정으로 읽히므로 UTC로 표시해야 날짜가 밀리지 않습니다.
const dateFormat = new Intl.DateTimeFormat('ko-KR', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  timeZone: 'UTC',
});
export const formatDate = (date: Date) => dateFormat.format(date);

/** 한글 기준 분당 약 500자로 읽기 시간을 추정합니다. */
export function readingMinutes(markdown = '') {
  const text = markdown
    .replace(/^(import|export)\s.*$/gm, '')
    .replace(/<[^>]+>/g, '')
    .replace(/\]\([^)]*\)/g, '')
    .replace(/[\s#*_`>|~\[\]!-]/g, '');
  return Math.max(1, Math.round(text.length / 500));
}
