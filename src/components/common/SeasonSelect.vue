<script setup lang="ts">
import Select from '@/volt/Select.vue'

const season = defineModel<number | undefined>({ required: true })

defineProps<{
  seasons: number[]
  loading?: boolean
}>()
</script>

<template>
  <Select
    v-model="season"
    :options="seasons"
    :loading="loading"
    placeholder="Temporada"
    aria-label="Temporada"
    filter
    filter-placeholder="Buscar ano"
    class="w-40"
  />
</template>
