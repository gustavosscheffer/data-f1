<script setup lang="ts">
import DriverLink from '@/components/driver/DriverLink.vue'
import { computed } from 'vue'
import type { RaceResult } from '@/api/jolpica'
import PositionBadge from '@/components/standings/PositionBadge.vue'
import { formatGap, lapTimeToMs } from '@/utils/result'

const props = defineProps<{ results: RaceResult[] }>()

const laps = computed(() => {
  const withLap = props.results
    .filter((result) => result.FastestLap)
    .map((result) => ({ result, ms: lapTimeToMs(result.FastestLap!.Time.time) }))
    .sort((a, b) => a.ms - b.ms)

  const best = withLap[0]?.ms ?? 0
  return withLap.map((lap, index) => ({
    ...lap,
    rank: String(index + 1),
    gap: index === 0 ? '' : formatGap(lap.ms - best),
  }))
})
</script>

<template>
  <div class="overflow-x-auto">
    <table class="w-full text-sm">
      <thead class="text-left text-xs text-muted-color uppercase">
        <tr>
          <th class="w-12 py-2">#</th>
          <th class="py-2">Piloto</th>
          <th class="w-16 py-2 text-center">Volta</th>
          <th class="py-2 text-right">Tempo</th>
          <th class="w-24 py-2 text-right">Diferença</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-surface-200 tabular-nums dark:divide-surface-800">
        <tr v-for="{ result, rank, gap } in laps" :key="result.Driver.driverId">
          <td class="py-2"><PositionBadge :position="rank" /></td>
          <td class="py-2">
            <DriverLink :driver="result.Driver" />
            <p class="text-xs text-muted-color">{{ result.Constructor.name }}</p>
          </td>
          <td class="py-2 text-center">{{ result.FastestLap!.lap }}</td>
          <td class="py-2 text-right font-semibold">{{ result.FastestLap!.Time.time }}</td>
          <td class="py-2 text-right text-muted-color">{{ gap }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
