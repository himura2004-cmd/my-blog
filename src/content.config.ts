import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { CATEGORY_SLUGS } from './config';

const posts = defineCollection({
  // 밑줄(_)로 시작하는 파일은 발행되지 않습니다.
  loader: glob({ base: './src/content/posts', pattern: '**/[^_]*.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    category: z.enum(CATEGORY_SLUGS),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    /** 글 하단 '작성자 코멘트' 박스에 한 줄씩 표시됩니다. */
    authorComment: z.array(z.string()).optional(),
    ogImage: z.string().optional(),
    /** true면 개발 서버에서만 보입니다. */
    draft: z.boolean().default(false),
  }),
});

export const collections = { posts };
