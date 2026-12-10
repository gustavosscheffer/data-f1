<script setup lang="ts">
import { RouterLink } from 'vue-router'
</script>

<template>
  <RouterLink
    to="/"
    class="inline-flex items-center gap-1 text-xl font-black tracking-tight text-surface-900 italic dark:text-surface-0"
    aria-label="data F1, ir para o início"
  >
    data<span class="rounded-sm bg-primary-600 px-1 text-white not-italic">F1</span>
  </RouterLink>
</template>
