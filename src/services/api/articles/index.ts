import { admin } from '../auth'
import {
  articleListSchema,
  articleSchema,
  mutationResultSchema,
  type Draft,
} from './schemas'

export async function listArticles(offset: number) {
  return articleListSchema.parse(
    await admin.get('/admin/articles', { limit: 20, offset }),
  )
}
export async function getArticle(id: string) {
  return articleSchema.parse(
    await admin.get(`/admin/articles/${encodeURIComponent(id)}`),
  )
}
export async function createArticle(draft: Draft) {
  return mutationResultSchema.parse(await admin.post('/admin/articles', draft))
}
export async function saveDraft(id: string, revision: number, draft: Draft) {
  return mutationResultSchema.parse(
    await admin.put(`/admin/articles/${encodeURIComponent(id)}/draft`, {
      revision,
      draft,
    }),
  )
}
export async function mutate(
  id: string,
  action: 'publish' | 'unpublish',
  revision: number,
) {
  return mutationResultSchema.parse(
    await admin.post(`/admin/articles/${encodeURIComponent(id)}/${action}`, {
      revision,
    }),
  )
}
