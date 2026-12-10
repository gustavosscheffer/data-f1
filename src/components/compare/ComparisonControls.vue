<script setup lang="ts">
import SecondaryButton from '@/volt/SecondaryButton.vue'
import SeasonSelect from '@/components/common/SeasonSelect.vue'
import DriverPicker from './DriverPicker.vue'
import type { RankedDriver } from '@/utils/compare'

const season = defineModel<number | undefined>('season', { required: true })
const driverA = defineModel<string | undefined>('driverA', { required: true })
const driverB = defineModel<string | undefined>('driverB', { required: true })

defineProps<{
  seasons: number[]
  drivers: RankedDriver[]
  colorA: string
  colorB: string
  loadingSeasons?: boolean
}>()

function swap() {
  ;[driverA.value, driverB.value] = [driverB.value, driverA.value]
}
</script>

<template>
  <div class="grid items-end gap-4 md:grid-cols-[auto_1fr_auto_1fr]">
    <label class="flex flex-col gap-1 text-sm font-medium">
      Temporada
      <SeasonSelect v-model="season" :seasons="seasons" :loading="loadingSeasons" />
    </label>
    <DriverPicker
      v-model="driverA"
      :drivers="drivers"
      label="Piloto 1"
      :color="colorA"
      :disabled-driver-id="driverB"
    />
    <SecondaryButton
      label="⇄"
      aria-label="Inverter pilotos"
      title="Inverter pilotos"
      :disabled="!driverA || !driverB"
      @click="swap"
    />
    <DriverPicker
      v-model="driverB"
      :drivers="drivers"
      label="Piloto 2"
      :color="colorB"
      :disabled-driver-id="driverA"
    />
  </div>
</template>
