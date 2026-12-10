<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { SearchX } from '@lucide/vue'
import EmptyState from '@/components/common/EmptyState.vue'
</script>

<template>
  <div class="mx-auto flex max-w-xl flex-col gap-6 py-16">
    <h1
      class="text-center font-display text-5xl font-extrabold text-surface-900 uppercase italic dark:text-surface-0"
    >
      <span class="text-primary italic">404</span> · Saiu da pista!
    </h1>
    <EmptyState :icon="SearchX" message="A página que você procurou não existe ou mudou de lugar.">
      <RouterLink :to="{ name: 'calendar' }" class="font-semibold text-primary hover:underline">
        Voltar ao calendário
      </RouterLink>
    </EmptyState>
  </div>
</template>
