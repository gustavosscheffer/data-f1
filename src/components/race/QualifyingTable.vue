<script setup lang="ts">
import DriverLink from '@/components/driver/DriverLink.vue'
import type { QualifyingResult } from '@/api/jolpica'
import PositionBadge from '@/components/standings/PositionBadge.vue'

defineProps<{
  results: QualifyingResult[]
  gridByDriver?: Map<string, string>
}>()
</script>

<template>
  <div class="overflow-x-auto">
    <table class="w-full text-sm">
      <thead class="text-left text-xs text-muted-color uppercase">
        <tr>
          <th class="w-12 py-2">Pos</th>
          <th class="py-2">Piloto</th>
          <th class="py-2 text-right">Q1</th>
          <th class="py-2 text-right">Q2</th>
          <th class="py-2 text-right">Q3</th>
          <th v-if="gridByDriver?.size" class="w-20 py-2 text-center">Largou</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-surface-200 tabular-nums dark:divide-surface-800">
        <tr v-for="result in results" :key="result.Driver.driverId">
          <td class="py-2"><PositionBadge :position="result.position" /></td>
          <td class="py-2">
            <DriverLink :driver="result.Driver" />
            <p class="text-xs text-muted-color">{{ result.Constructor.name }}</p>
          </td>
          <td class="py-2 text-right">{{ result.Q1 ?? '—' }}</td>
          <td class="py-2 text-right">{{ result.Q2 ?? '—' }}</td>
          <td class="py-2 text-right font-semibold">{{ result.Q3 ?? '—' }}</td>
          <td v-if="gridByDriver?.size" class="py-2 text-center">
            {{
              gridByDriver.get(result.Driver.driverId) === '0'
                ? 'Box'
                : (gridByDriver.get(result.Driver.driverId) ?? '—')
            }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
