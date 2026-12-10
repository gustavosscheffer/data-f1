<script setup lang="ts">
import { computed } from 'vue'
import LineChart from '@/components/charts/LineChart.vue'
import type { SessionDriver } from '@/api/openf1'
import { teamColor } from '@/utils/analysis'

const props = defineProps<{
  positions: Map<number, (number | null)[]>
  drivers: SessionDriver[]
  totalLaps: number
}>()

const labels = computed(() => Array.from({ length: props.totalLaps }, (_, i) => String(i + 1)))

const series = computed(() => {
  const seenTeams = new Set<string>()
  return props.drivers.map((driver) => {
    const dashed = seenTeams.has(driver.team_name)
    seenTeams.add(driver.team_name)
    return {
      label: driver.name_acronym,
      color: teamColor(driver),
      dashed,
      data: props.positions.get(driver.driver_number) ?? [],
    }
  })
})
</script>

<template>
  <LineChart
    :labels="labels"
    :series="series"
    y-title="Posição"
    reverse-y
    :show-points="false"
    :format-value="(value) => `P${value}`"
    :tooltip-title="(index) => `Volta ${index + 1}`"
    height-class="h-[28rem]"
  />
</template>
