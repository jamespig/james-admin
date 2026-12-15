<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useMutation, useQueryClient } from '@tanstack/vue-query'
import { signOut } from '../features/auth/session'
import Header from '../components/Header.vue'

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
    <Header show-logout :signing-out="signingOut" @logout="onSignOut" />
  </div>
</template>
