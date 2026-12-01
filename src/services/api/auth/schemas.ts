import { z } from 'zod'

export const csrfSchema = z.object({ csrf_token: z.string() })
export const tokensSchema = z.object({
  access_token: z.string(),
  csrf_token: z.string(),
  token_type: z.literal('Bearer'),
  expires_in: z.number().int().positive(),
  session_expires_at: z.string(),
})
export type Tokens = z.infer<typeof tokensSchema>
