<script setup lang="ts">
import DriverLink from '@/components/driver/DriverLink.vue'
import { computed } from 'vue'
import type { RaceResult } from '@/api/jolpica'
import PositionBadge from '@/components/standings/PositionBadge.vue'
import { teamColorById } from '@/utils/teams'

const props = defineProps<{ results: RaceResult[] }>()

const podium = computed(() => {
  const [first, second, third] = props.results
  return [
    { result: second, height: 'sm:h-28' },
    { result: first, height: 'sm:h-36' },
    { result: third, height: 'sm:h-24' },
  ].filter((step) => step.result !== undefined)
})
</script>

<template>
  <div class="grid grid-cols-3 items-end gap-2 sm:gap-4">
    <div
      v-for="{ result, height } in podium"
      :key="result!.Driver.driverId"
      class="flex flex-col items-center gap-1 border-t-4 bg-surface-100 p-3 text-center chamfer-sm dark:bg-surface-800"
      :class="height"
      :style="{ borderTopColor: teamColorById(result!.Constructor.constructorId) }"
    >
      <PositionBadge :position="result!.position" />
      <DriverLink :driver="result!.Driver" short class="leading-tight font-bold" />
      <span class="text-xs text-muted-color">{{ result!.Constructor.name }}</span>
    </div>
  </div>
</template>
