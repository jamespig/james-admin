import { admin } from '../auth'
import {
  articleListSchema,
  articleSchema,
  mutationResultSchema,
  type Draft,
} from './schemas'

export async function listArticles(offset: number) {
  return articleListSchema.parse(
    await admin(`/admin/articles?limit=20&offset=${offset}`),
  )
}
export async function getArticle(id: string) {
  return articleSchema.parse(
    await admin(`/admin/articles/${encodeURIComponent(id)}`),
  )
}
export async function createArticle(draft: Draft) {
  return mutationResultSchema.parse(
    await admin('/admin/articles', { method: 'POST', data: draft }),
  )
}
export async function saveDraft(id: string, revision: number, draft: Draft) {
  return mutationResultSchema.parse(
    await admin(`/admin/articles/${encodeURIComponent(id)}/draft`, {
      method: 'PUT',
      data: { revision, draft },
    }),
  )
}
export async function mutate(
  id: string,
  action: 'publish' | 'unpublish',
  revision: number,
) {
  return mutationResultSchema.parse(
    await admin(`/admin/articles/${encodeURIComponent(id)}/${action}`, {
      method: 'POST',
      data: { revision },
    }),
  )
}
