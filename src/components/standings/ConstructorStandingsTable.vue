<script setup lang="ts">
import { computed } from 'vue'
import type { ConstructorStanding } from '@/api/jolpica'
import CountryFlag from '@/components/common/CountryFlag.vue'
import TeamBar from '@/components/common/TeamBar.vue'
import PointsBar from './PointsBar.vue'
import PositionBadge from './PositionBadge.vue'

const props = defineProps<{ standings: ConstructorStanding[] }>()

const maxPoints = computed(() => Number(props.standings[0]?.points ?? 0))
</script>

<template>
  <table class="w-full text-sm">
    <thead class="text-left text-xs text-muted-color uppercase">
      <tr>
        <th class="w-12 py-2">Pos</th>
        <th class="py-2">Equipe</th>
        <th class="w-20 py-2 text-center">Vitórias</th>
        <th class="py-2 text-right sm:w-1/2">Pontos</th>
      </tr>
    </thead>
    <tbody class="divide-y divide-surface-200 dark:divide-surface-800">
      <tr v-for="standing in standings" :key="standing.Constructor.constructorId">
        <td class="py-2"><PositionBadge :position="standing.positionText" /></td>
        <td class="py-2">
          <div class="flex items-stretch gap-3">
            <TeamBar :constructor-id="standing.Constructor.constructorId" />
            <div>
              <span class="font-semibold text-surface-900 dark:text-surface-0">
                {{ standing.Constructor.name }}
              </span>
              <p class="flex items-center gap-1.5 text-xs text-muted-color">
                <CountryFlag :nationality="standing.Constructor.nationality" />
                {{ standing.Constructor.nationality }}
              </p>
            </div>
          </div>
        </td>
        <td class="py-2 text-center tabular-nums">{{ standing.wins }}</td>
        <td class="py-2">
          <PointsBar :points="Number(standing.points)" :max-points="maxPoints" />
        </td>
      </tr>
    </tbody>
  </table>
</template>
