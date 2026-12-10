<script setup lang="ts">
withDefaults(defineProps<{ as?: string }>(), { as: 'h2' })
</script>

<template>
  <component
    :is="as"
    class="flex items-center gap-2 font-display text-xl font-bold tracking-wide text-surface-900 uppercase dark:text-surface-0"
  >
    <span class="block h-5 w-1 shrink-0 bg-primary" aria-hidden="true" />
    <slot />
  </component>
</template>
