<script setup lang="ts">
import type { Component } from 'vue'
import { Flag } from '@lucide/vue'

withDefaults(defineProps<{ message: string; icon?: Component }>(), { icon: () => Flag })
</script>

<template>
  <div
    class="flex flex-col items-center gap-3 rounded-sm border border-dashed border-surface-300 px-6 py-12 text-center dark:border-surface-700"
    role="status"
  >
    <span
      class="inline-flex size-12 items-center justify-center rounded-full bg-surface-100 text-surface-500 dark:bg-surface-800 dark:text-surface-400"
    >
      <component :is="icon" class="size-6" aria-hidden="true" />
    </span>
    <p class="max-w-md text-muted-color">{{ message }}</p>
    <slot />
  </div>
</template>
