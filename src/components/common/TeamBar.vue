<script setup lang="ts">
import { computed } from 'vue'
import { teamColorById } from '@/utils/teams'

const props = defineProps<{ constructorId?: string; color?: string }>()

const background = computed(() => props.color ?? teamColorById(props.constructorId))
</script>

<template>
  <span
    class="inline-block w-1.5 shrink-0 -skew-x-12 self-stretch"
    :style="{ background }"
    aria-hidden="true"
  />
</template>
