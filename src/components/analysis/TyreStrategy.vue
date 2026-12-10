<script setup lang="ts">
import { computed } from 'vue'
import type { PitStop, SessionDriver, Stint } from '@/api/openf1'
import { compoundStyle, COMPOUND_STYLES, getDriverStints, pitStopDuration } from '@/utils/analysis'

const props = defineProps<{
  stints: Stint[]
  pitStops: PitStop[]
  drivers: SessionDriver[]
  totalLaps: number
}>()

const rows = computed(() =>
  props.drivers.map((driver) => ({
    driver,
    stints: getDriverStints(props.stints, driver.driver_number).map((stint) => ({
      stint,
      style: compoundStyle(stint.compound),
      left: ((stint.lap_start - 1) / props.totalLaps) * 100,
      width: ((stint.lap_end - stint.lap_start + 1) / props.totalLaps) * 100,
    })),
    pits: props.pitStops
      .filter((pit) => pit.driver_number === driver.driver_number)
      .map((pit) => ({ pit, duration: pitStopDuration(pit) })),
  })),
)

const legend = Object.values(COMPOUND_STYLES)
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="flex flex-wrap gap-3 text-xs">
      <span v-for="item in legend" :key="item.label" class="flex items-center gap-1">
        <span
          class="size-3 rounded-full ring-1 ring-surface-300"
          :style="{ backgroundColor: item.color }"
        />
        {{ item.label }}
      </span>
    </div>

    <ul class="flex flex-col gap-1.5">
      <li
        v-for="{ driver, stints, pits } in rows"
        :key="driver.driver_number"
        class="grid grid-cols-[3rem_1fr] items-center gap-2"
      >
        <span class="text-sm font-bold">{{ driver.name_acronym }}</span>
        <div class="relative h-6 rounded bg-surface-100 dark:bg-surface-800">
          <div
            v-for="{ stint, style, left, width } in stints"
            :key="stint.stint_number"
            class="absolute top-0 flex h-full items-center justify-center overflow-hidden rounded border border-surface-0 text-[10px] font-bold dark:border-surface-900"
            :style="{
              left: `${left}%`,
              width: `${width}%`,
              backgroundColor: style.color,
              color: style.text,
            }"
            :title="`${style.label}: voltas ${stint.lap_start}–${stint.lap_end}${stint.tyre_age_at_start ? ` (pneu com ${stint.tyre_age_at_start} voltas)` : ' (novo)'}`"
          >
            {{ stint.lap_end - stint.lap_start + 1 }}
          </div>
          <span
            v-for="{ pit, duration } in pits"
            :key="pit.lap_number"
            class="absolute -top-1 h-8 w-0.5 bg-surface-900 dark:bg-surface-0"
            :style="{ left: `${(pit.lap_number / totalLaps) * 100}%` }"
            :title="`Pit stop na volta ${pit.lap_number}${duration ? `: ${duration.seconds.toFixed(1)}s (${duration.kind})` : ''}`"
          />
        </div>
      </li>
    </ul>
    <p class="text-xs text-muted-color">
      O número em cada faixa é a quantidade de voltas do stint. As linhas verticais marcam os pit
      stops (passe o mouse para ver o tempo).
    </p>
  </div>
</template>
