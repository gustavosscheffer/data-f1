<script setup lang="ts">
import { computed } from 'vue'
import LineChart from '@/components/charts/LineChart.vue'
import type { Lap, PitStop, SessionDriver } from '@/api/openf1'
import { formatLapTime, getLapTimes, teamColor, type LapTimeOptions } from '@/utils/analysis'

const props = defineProps<{
  laps: Lap[]
  pitStops: PitStop[]
  drivers: SessionDriver[]
  totalLaps: number
  options: LapTimeOptions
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
      data: getLapTimes(
        props.laps,
        props.pitStops,
        driver.driver_number,
        props.totalLaps,
        props.options,
      ),
    }
  })
})
</script>

<template>
  <LineChart
    :labels="labels"
    :series="series"
    y-title="Tempo de volta"
    :format-value="formatLapTime"
    :tooltip-title="(index) => `Volta ${index + 1}`"
  />
</template>
