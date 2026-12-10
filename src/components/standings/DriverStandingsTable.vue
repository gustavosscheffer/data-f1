<script setup lang="ts">
import DriverLink from '@/components/driver/DriverLink.vue'
import CountryFlag from '@/components/common/CountryFlag.vue'
import TeamBar from '@/components/common/TeamBar.vue'
import { computed } from 'vue'
import type { DriverStanding } from '@/api/jolpica'
import PointsBar from './PointsBar.vue'
import PositionBadge from './PositionBadge.vue'

const props = defineProps<{ standings: DriverStanding[] }>()

const maxPoints = computed(() => Number(props.standings[0]?.points ?? 0))
</script>

<template>
  <table class="w-full text-sm">
    <thead class="text-left text-xs text-muted-color uppercase">
      <tr>
        <th class="w-12 py-2">Pos</th>
        <th class="py-2">Piloto</th>
        <th class="hidden py-2 md:table-cell">Equipe</th>
        <th class="w-20 py-2 text-center">Vitórias</th>
        <th class="py-2 text-right sm:w-1/3">Pontos</th>
      </tr>
    </thead>
    <tbody class="divide-y divide-surface-200 dark:divide-surface-800">
      <tr v-for="standing in standings" :key="standing.Driver.driverId">
        <td class="py-2"><PositionBadge :position="standing.positionText" /></td>
        <td class="py-2">
          <div class="flex items-stretch gap-3">
            <TeamBar
              :constructor-id="
                standing.Constructors[standing.Constructors.length - 1]?.constructorId
              "
            />
            <div class="min-w-0">
              <div class="flex items-center gap-2">
                <CountryFlag :nationality="standing.Driver.nationality" />
                <DriverLink :driver="standing.Driver" short-on-mobile />
                <span v-if="standing.Driver.code" class="hidden text-xs text-muted-color sm:inline">
                  {{ standing.Driver.code }}
                </span>
              </div>
              <p class="text-xs text-muted-color md:hidden">
                {{ standing.Constructors.map((c) => c.name).join(' / ') }}
              </p>
            </div>
          </div>
        </td>
        <td class="hidden py-2 md:table-cell">
          {{ standing.Constructors.map((c) => c.name).join(' / ') }}
        </td>
        <td class="py-2 text-center tabular-nums">{{ standing.wins }}</td>
        <td class="py-2">
          <PointsBar :points="Number(standing.points)" :max-points="maxPoints" />
        </td>
      </tr>
    </tbody>
  </table>
</template>
