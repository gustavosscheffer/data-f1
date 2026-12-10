<script setup lang="ts">
import DriverLink from '@/components/driver/DriverLink.vue'
import TeamBar from '@/components/common/TeamBar.vue'
import { computed } from 'vue'
import type { RaceResult } from '@/api/jolpica'
import PositionBadge from '@/components/standings/PositionBadge.vue'
import { formatResultTime, getPositionsGained } from '@/utils/result'

const props = defineProps<{ results: RaceResult[] }>()

const winnerLaps = computed(() => Number(props.results[0]?.laps ?? 0))

const rows = computed(() =>
  props.results.map((result) => ({
    result,
    time: formatResultTime(result, winnerLaps.value),
    gained: getPositionsGained(result),
    startLabel: result.grid === '0' ? 'Box' : result.grid,
  })),
)
</script>

<template>
  <div class="overflow-x-auto">
    <table class="w-full text-sm">
      <thead class="text-left text-xs text-muted-color uppercase">
        <tr>
          <th class="w-12 py-2">Pos</th>
          <th class="py-2">Piloto</th>
          <th class="w-20 py-2 text-center">
            <span class="sm:hidden" aria-hidden="true">Grid</span>
            <span class="hidden sm:inline">Largada</span>
          </th>
          <th class="hidden w-16 py-2 text-center sm:table-cell">Voltas</th>
          <th class="py-2 text-right">
            <span class="sm:hidden" aria-hidden="true">Tempo</span>
            <span class="hidden sm:inline">Tempo / Status</span>
          </th>
          <th class="w-10 py-2 text-right sm:w-16">Pts</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-surface-200 dark:divide-surface-800">
        <tr v-for="{ result, time, gained, startLabel } in rows" :key="result.Driver.driverId">
          <td class="py-2"><PositionBadge :position="result.positionText" /></td>
          <td class="py-2">
            <div class="flex items-stretch gap-2 sm:gap-3">
              <TeamBar :constructor-id="result.Constructor.constructorId" />
              <div class="min-w-0">
                <DriverLink :driver="result.Driver" short-on-mobile />
                <p class="truncate text-xs text-muted-color">{{ result.Constructor.name }}</p>
              </div>
            </div>
          </td>
          <td class="py-2 text-center tabular-nums">
            {{ startLabel }}
            <span
              v-if="gained"
              class="ml-1 text-xs font-semibold"
              :class="
                gained > 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
              "
              :title="gained > 0 ? `Ganhou ${gained} posições` : `Perdeu ${-gained} posições`"
            >
              {{ gained > 0 ? '▲' : '▼' }}{{ Math.abs(gained) }}
            </span>
          </td>
          <td class="hidden py-2 text-center tabular-nums sm:table-cell">{{ result.laps }}</td>
          <td class="py-2 text-right num text-base">{{ time }}</td>
          <td class="py-2 text-right num text-lg">
            {{ Number(result.points) > 0 ? result.points : '' }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
