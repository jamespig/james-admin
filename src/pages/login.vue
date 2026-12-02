<script setup lang="ts">
import { shallowRef } from 'vue'
import { useMutation } from '@tanstack/vue-query'
import { useRouter } from 'vue-router'
import { z } from 'zod'
import type { AuthFormField, FormSubmitEvent } from '@nuxt/ui'
import AppHeader from '../app/components/AppHeader.vue'
import { signIn } from '../features/auth/session'
import { session } from '../services/api/auth'
import { ApiError } from '../services/api/axios'

const router = useRouter()
const errorMessage = shallowRef('')
const fields: AuthFormField[] = [
  {
    name: 'email',
    type: 'email',
    label: 'Email',
    placeholder: 'you@example.com',
    required: true,
    autocomplete: 'username',
  },
  {
    name: 'password',
    type: 'password',
    label: 'Password',
    placeholder: '輸入密碼',
    required: true,
    autocomplete: 'current-password',
  },
]
const schema = z.object({
  email: z.string().trim().min(1, '請輸入 Email').email('請輸入有效的 Email'),
  password: z.string().min(1, '請輸入密碼'),
})
type Credentials = z.output<typeof schema>
let pendingCredentials: Credentials | undefined
const {
  mutateAsync: submitLogin,
  isPending: busy,
  reset: resetLogin,
} = useMutation({
  retry: false,
  gcTime: 0,
  mutationFn: async () => {
    const credentials = pendingCredentials
    if (!credentials) throw new Error('Missing credentials')
    try {
      await signIn(credentials.email, credentials.password)
    } catch (error) {
      // Do not retain an Axios error or its request body in the mutation cache.
      throw new ApiError(
        error instanceof ApiError ? error.status : 0,
        '登入失敗',
      )
    } finally {
      pendingCredentials = undefined
    }
  },
})

async function onSubmit(event: FormSubmitEvent<Credentials>) {
  if (busy.value) return
  errorMessage.value = ''
  session.notice = ''
  try {
    pendingCredentials = event.data
    await submitLogin()
    await router.replace('/')
  } catch (error) {
    errorMessage.value =
      session.notice ||
      (error instanceof ApiError && error.status === 401
        ? 'Email 或密碼不正確。'
        : '登入失敗，請檢查網路連線或稍後再試。')
  } finally {
    pendingCredentials = undefined
    resetLogin()
  }
}
</script>

<template>
  <div class="min-h-screen bg-default text-default">
    <AppHeader />
    <main
      class="mx-auto flex min-h-[calc(100dvh-5rem)] max-w-md items-center px-6 py-12"
    >
      <div class="w-full">
        <p class="mb-3 text-sm font-semibold tracking-widest text-secondary">
          JAMESPIG / ADMIN
        </p>
        <h1 class="font-handwriting text-6xl font-bold text-highlighted">
          Welcome back<span class="text-secondary">.</span>
        </h1>
        <p class="mt-3 mb-8 text-sm text-muted">登入以進入你的工作空間。</p>
        <div class="border border-default bg-elevated p-6 sm:p-8">
          <UAlert
            v-if="errorMessage || session.notice"
            class="mb-6"
            color="error"
            variant="subtle"
            :title="errorMessage || session.notice"
            role="alert"
          />
          <UAuthForm
            :fields="fields"
            :schema="schema"
            :loading="busy"
            :disabled="busy"
            :submit="{ label: '登入', size: 'lg' }"
            @submit="onSubmit"
          />
        </div>
      </div>
    </main>
  </div>
</template>
