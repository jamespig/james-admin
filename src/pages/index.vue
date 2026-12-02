<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useMutation, useQueryClient } from '@tanstack/vue-query'
import { signOut } from '../features/auth/session'
import AppFooter from '../app/components/AppFooter.vue'
import AppHeader from '../app/components/AppHeader.vue'

const router = useRouter()
const queryClient = useQueryClient()
const { mutateAsync: submitLogout, isPending: signingOut } = useMutation({
  mutationFn: async () => {
    try {
      await signOut()
    } catch {
      throw new Error('登出結果不明')
    }
  },
  retry: false,
  gcTime: 0,
})

async function onSignOut() {
  if (signingOut.value) return
  try {
    await submitLogout()
  } catch {
    // The auth service records an uncertain outcome without retrying.
  } finally {
    queryClient.clear()
    await router.replace('/login')
  }
}

const modules: {
  title: string
  icon: string
  classes: string
  iconClass?: string
  titleClass?: string
}[] = [
  {
    title: 'Article Management',
    icon: 'i-lucide-file-text',
    classes:
      'col-span-2 min-h-[250px] bg-tile-primary text-highlighted min-[701px]:row-span-2 min-[701px]:p-[31px]',
    titleClass: 'text-3xl',
  },
  {
    title: 'New Article',
    icon: 'i-lucide-file-pen-line',
    classes: 'col-span-2 min-h-40 bg-tile-soft text-inverted min-[701px]:p-6',
  },
]
</script>

<template>
  <div class="min-h-screen bg-default text-default">
    <AppHeader />
    <main
      class="mx-auto max-w-300 px-6 py-15 min-[701px]:px-8 min-150:pt-18 min-150:pb-20"
    >
      <div class="mb-8 flex justify-end">
        <UButton
          color="neutral"
          variant="outline"
          :loading="signingOut"
          :disabled="signingOut"
          @click="onSignOut"
          >登出</UButton
        >
      </div>
      <section class="pb-16 min-150:pb-22" aria-labelledby="welcome-title">
        <h1
          id="welcome-title"
          class="m-0 font-handwriting text-[clamp(56px,7vw,96px)] leading-[1.18] font-bold text-highlighted"
        >
          Hello, James
        </h1>
      </section>
      <section aria-label="功能模組">
        <div
          class="grid grid-cols-2 gap-3.5 min-[701px]:grid-cols-4 min-[701px]:grid-rows-[200px_180px]"
        >
          <button
            v-for="module in modules"
            :key="module.title"
            class="flex min-w-0 flex-col items-start justify-between overflow-hidden rounded-none border-0 p-[22px] text-left opacity-100"
            :class="module.classes"
            type="button"
            disabled
          >
            <UIcon
              :name="module.icon"
              :class="module.iconClass ?? 'size-8'"
              aria-hidden="true"
            />
            <span
              class="font-bold tracking-[0.04em]"
              :class="module.titleClass ?? 'text-[19px]'"
              >{{ module.title }}</span
            >
          </button>
        </div>
      </section>
    </main>
    <AppFooter />
  </div>
</template>
