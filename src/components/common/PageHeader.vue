<script setup lang="ts">
defineProps<{ eyebrow?: string; title?: string; subtitle?: string }>()
</script>

<template>
  <header
    class="flex flex-wrap items-end justify-between gap-4 border-b border-surface-200 pb-4 dark:border-surface-800"
  >
    <div class="min-w-0">
      <p
        v-if="eyebrow"
        class="font-display text-sm font-semibold tracking-[0.2em] text-primary uppercase"
      >
        {{ eyebrow }}
      </p>
      <h1
        class="font-display text-4xl leading-none font-extrabold text-surface-900 uppercase italic sm:text-5xl dark:text-surface-0"
      >
        <slot name="title">{{ title }}</slot>
      </h1>
      <p v-if="subtitle || $slots.subtitle" class="mt-2 text-muted-color">
        <slot name="subtitle">{{ subtitle }}</slot>
      </p>
    </div>
    <slot name="actions" />
  </header>
</template>
