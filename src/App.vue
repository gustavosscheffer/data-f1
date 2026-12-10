<script setup lang="ts">
import { RouterView } from 'vue-router'
import { VueQueryDevtools } from '@tanstack/vue-query-devtools'
import Toast from '@/volt/Toast.vue'
import AppSidebar from '@/components/layout/AppSidebar.vue'
import { useRateLimitToast } from '@/composables/useRateLimitToast'

useRateLimitToast()
</script>

<template>
  <a
    href="#conteudo"
    class="sr-only z-50 rounded-md bg-primary px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
  >
    Pular para o conteúdo
  </a>

  <div class="flex min-h-screen flex-col md:flex-row">
    <AppSidebar />
    <main id="conteudo" class="min-w-0 flex-1 p-4 outline-none md:p-8" tabindex="-1">
      <RouterView v-slot="{ Component, route }">
        <Transition name="page" mode="out-in">
          <component :is="Component" :key="route.matched[0]?.path" />
        </Transition>
      </RouterView>
    </main>
  </div>
  <Toast position="bottom-right" />
  <VueQueryDevtools />
</template>
