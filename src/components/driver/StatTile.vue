<script setup lang="ts">
defineProps<{ label: string; value: string | number; hint?: string }>()
</script>

<template>
  <div
    class="flex flex-col border-l-2 border-primary bg-surface-100 p-3 chamfer-sm sm:p-4 dark:bg-surface-800"
    :title="hint"
  >
    <span class="num text-3xl leading-none text-surface-900 sm:text-4xl dark:text-surface-0">
      {{ value }}
    </span>
    <span class="mt-1 font-display text-sm tracking-wider text-muted-color uppercase">{{
      label
    }}</span>
  </div>
</template>
