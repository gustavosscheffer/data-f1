<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ position: string }>()

const positionClass = computed(() => {
  switch (props.position) {
    case '1':
      return 'bg-amber-400 text-amber-950'
    case '2':
      return 'bg-zinc-300 text-zinc-900'
    case '3':
      return 'bg-orange-400 text-orange-950'
    default:
      return 'bg-surface-900 text-surface-0 dark:bg-surface-0 dark:text-surface-950'
  }
})
</script>

<template>
  <span
    class="inline-flex size-8 items-center justify-center rounded-sm num text-lg leading-none font-bold"
    :class="positionClass"
  >
    {{ position }}
  </span>
</template>
