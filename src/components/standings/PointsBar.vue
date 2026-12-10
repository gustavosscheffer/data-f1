<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ points: number; maxPoints: number }>()

const percent = computed(() => (props.maxPoints > 0 ? (props.points / props.maxPoints) * 100 : 0))
</script>

<template>
  <div class="flex items-center gap-3">
    <div
      class="hidden h-2 flex-1 -skew-x-12 overflow-hidden bg-surface-100 sm:block dark:bg-surface-800"
    >
      <div class="h-full bg-primary" :style="{ width: `${percent}%` }" />
    </div>
    <span class="w-14 text-right num text-lg">{{ points }}</span>
  </div>
</template>
