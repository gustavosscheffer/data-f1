<script setup lang="ts">
import { computed } from 'vue'
import { CloudRain, Droplets, Sun, Thermometer, Wind } from '@lucide/vue'
import type { WeatherSample } from '@/api/openf1'
import type { TrackStatus } from '@/utils/raceControl'

const props = defineProps<{ status: TrackStatus; weather?: WeatherSample }>()

const STATUS = {
  unknown: {
    label: 'Aguardando',
    class: 'bg-surface-200 text-surface-700 dark:bg-surface-800 dark:text-surface-300',
  },
  green: { label: 'Pista verde', class: 'bg-green-600 text-white' },
  yellow: { label: 'Bandeira amarela', class: 'bg-yellow-400 text-yellow-950' },
  vsc: { label: 'Safety car virtual', class: 'bg-amber-500 text-amber-950' },
  sc: { label: 'Safety car', class: 'bg-amber-500 text-amber-950' },
  red: { label: 'Bandeira vermelha', class: 'bg-red-600 text-white' },
  chequered: {
    label: 'Bandeira quadriculada',
    class: 'bg-surface-950 text-white dark:bg-surface-0 dark:text-surface-950',
  },
} satisfies Record<TrackStatus, { label: string; class: string }>

const current = computed(() => STATUS[props.status])

const cells = computed(() => {
  const weather = props.weather
  if (!weather) return []
  return [
    { label: 'Ar', value: weather.air_temperature.toFixed(1), unit: '°C', icon: Thermometer },
    { label: 'Pista', value: weather.track_temperature.toFixed(1), unit: '°C', icon: Sun },
    { label: 'Umidade', value: weather.humidity.toFixed(0), unit: '%', icon: Droplets },
    { label: 'Vento', value: (weather.wind_speed * 3.6).toFixed(1), unit: 'km/h', icon: Wind },
    { label: 'Chuva', value: weather.rainfall > 0 ? 'Sim' : 'Não', unit: '', icon: CloudRain },
  ]
})
</script>

<template>
  <div
    class="flex flex-wrap items-stretch gap-px overflow-hidden border border-surface-200 bg-surface-200 dark:border-surface-800 dark:bg-surface-800"
  >
    <div
      class="flex min-w-44 flex-col justify-center px-4 py-2 transition-colors duration-300"
      :class="current.class"
      aria-live="polite"
    >
      <span class="font-display text-xs tracking-[0.2em] uppercase opacity-80">Pista</span>
      <span class="font-display text-lg leading-tight font-bold uppercase">{{
        current.label
      }}</span>
    </div>

    <div
      v-for="cell in cells"
      :key="cell.label"
      class="flex flex-1 basis-24 flex-col justify-center bg-surface-0 px-4 py-2 dark:bg-surface-900"
    >
      <span
        class="flex items-center gap-1 font-display text-xs tracking-[0.2em] text-muted-color uppercase"
      >
        <component :is="cell.icon" class="size-3" aria-hidden="true" />
        {{ cell.label }}
      </span>
      <span class="num text-xl leading-tight text-surface-900 dark:text-surface-0">
        {{ cell.value
        }}<span class="ml-0.5 font-sans text-xs font-normal text-muted-color">{{ cell.unit }}</span>
      </span>
    </div>
  </div>
</template>
