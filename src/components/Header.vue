<script setup lang="ts">
defineProps<{ showLogout?: boolean; signingOut?: boolean }>()
defineEmits<{ logout: [] }>()
</script>

<template>
  <header class="sticky top-0 z-20 bg-default/50 backdrop-blur-sm">
    <div class="grid h-18 grid-cols-[1fr_auto_1fr] items-center sm:h-20">
      <span aria-hidden="true" />
      <router-link
        class="block w-[min(9.875rem,40vw)] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-primary sm:w-46"
        to="/"
        aria-label="首頁"
      >
        <img
          class="block h-auto w-full"
          src="/Jamespig.svg"
          alt=""
          width="250"
          height="49"
        />
      </router-link>
      <UButton
        v-if="showLogout"
        type="button"
        color="primary"
        aria-label="Logout"
        :loading="signingOut"
        :disabled="signingOut"
        class="h-full w-18 justify-self-end justify-center rounded-none text-base font-bold focus-visible:outline-3 focus-visible:outline-offset-[-4px] focus-visible:outline-secondary sm:w-36 sm:text-xl"
        @click="$emit('logout')"
      >
        <UIcon
          name="i-lucide-log-out"
          class="size-6 sm:hidden"
          aria-hidden="true"
        />
        <span class="hidden sm:inline">Logout</span>
      </UButton>
    </div>
  </header>
</template>
