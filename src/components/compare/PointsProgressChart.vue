<script setup lang="ts">
import LineChart, { type LineSeries } from '@/components/charts/LineChart.vue'

defineProps<{
  labels: string[]
  titles: string[]
  series: LineSeries[]
}>()
</script>

<template>
  <LineChart
    :labels="labels"
    :series="series"
    y-title="Pontos acumulados"
    :tooltip-title="(index) => titles[index] ?? ''"
  />
</template>
