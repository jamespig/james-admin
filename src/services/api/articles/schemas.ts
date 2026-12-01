import { z } from 'zod'

export const draftSchema = z.object({
  title: z.string().optional(),
  summary: z.string().optional(),
  slug: z.string().optional(),
  category: z.string().optional(),
  tags: z.array(z.string()).optional(),
  cover_url: z.string().optional(),
  body_markdown: z.string().optional(),
})
export type Draft = z.infer<typeof draftSchema>
export const articleSchema = z.object({
  id: z.string(),
  author_id: z.string(),
  slug: z.string().nullable(),
  revision: z.number().int(),
  is_published: z.boolean(),
  first_published_at: z.string().nullable(),
  last_published_at: z.string().nullable(),
  draft: draftSchema.nullable().optional(),
  published: draftSchema.nullable().optional(),
})
export type Article = z.infer<typeof articleSchema>
export const articleListSchema = z.object({
  articles: z.array(articleSchema),
  offset: z.number().int(),
  limit: z.number().int(),
})
export const mutationResultSchema = z.object({
  id: z.string(),
  revision: z.number().int(),
})
