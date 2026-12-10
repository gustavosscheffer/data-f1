<script setup lang="ts">
import { computed } from 'vue'
import { countryCode, nationalityCode } from '@/utils/flags'

const props = defineProps<{ country?: string; nationality?: string }>()

const code = computed(() =>
  props.country ? countryCode(props.country) : nationalityCode(props.nationality),
)
const label = computed(() => props.country ?? props.nationality)
</script>

<template>
  <span
    v-if="code"
    class="fi shrink-0 rounded-[2px] shadow-[0_0_0_1px_rgb(0_0_0/0.1)]"
    :class="`fi-${code}`"
    role="img"
    :aria-label="label"
    :title="label"
  />
</template>
