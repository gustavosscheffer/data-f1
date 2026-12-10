<script setup lang="ts">
import type { SessionDriver } from '@/api/openf1'
import { teamColor } from '@/utils/analysis'

defineProps<{
  entries: { driver: SessionDriver; lapsCompleted: number }[]
  highlightedDriver?: number | null
}>()

const emit = defineEmits<{ select: [driverNumber: number] }>()
</script>

<template>
  <ol class="flex min-w-0 flex-col text-sm" aria-label="Posições na pista">
    <li v-for="({ driver }, index) in entries" :key="driver.driver_number">
      <button
        type="button"
        class="flex w-full items-center gap-2 rounded px-2 py-1 text-left hover:bg-surface-100 dark:hover:bg-surface-800"
        :class="{
          'bg-primary-50 dark:bg-primary-500/15': driver.driver_number === highlightedDriver,
        }"
        :aria-pressed="driver.driver_number === highlightedDriver"
        @click="emit('select', driver.driver_number)"
      >
        <span class="w-6 text-right font-bold tabular-nums">{{ index + 1 }}</span>
        <span
          class="h-4 w-1 shrink-0 rounded"
          aria-hidden="true"
          :style="{ backgroundColor: teamColor(driver) }"
        />
        <span class="font-semibold">{{ driver.name_acronym }}</span>
        <span class="ml-auto min-w-0 truncate text-xs text-muted-color">{{
          driver.team_name
        }}</span>
      </button>
    </li>
  </ol>
</template>
