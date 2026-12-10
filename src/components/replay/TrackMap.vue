<script setup lang="ts">
import { computed } from 'vue'
import { getBounds, type Point } from '@/utils/replay'

export interface CarMarker {
  driverNumber: number
  label: string
  color: string
  x: number
  y: number
}

const props = defineProps<{
  outline: Point[]
  cars: CarMarker[]
  highlightedDriver?: number | null
}>()

const emit = defineEmits<{ select: [driverNumber: number] }>()

const flip = (p: Point): Point => ({ x: p.x, y: -p.y })

const outlinePoints = computed(() => props.outline.map(flip))
const bounds = computed(() => getBounds(outlinePoints.value))
const viewBox = computed(
  () => `${bounds.value.minX} ${bounds.value.minY} ${bounds.value.width} ${bounds.value.height}`,
)
const outlinePath = computed(() => outlinePoints.value.map((p) => `${p.x},${p.y}`).join(' '))

const size = computed(() => Math.max(bounds.value.width, bounds.value.height))
const carRadius = computed(() => size.value * 0.009)
const fontSize = computed(() => size.value * 0.018)

const orderedCars = computed(() =>
  [...props.cars].sort(
    (a, b) =>
      Number(a.driverNumber === props.highlightedDriver) -
      Number(b.driverNumber === props.highlightedDriver),
  ),
)
</script>

<template>
  <svg :viewBox="viewBox" class="h-full w-full" role="img" aria-label="Mapa do circuito">
    <polyline
      :points="outlinePath"
      fill="none"
      class="stroke-surface-300 dark:stroke-surface-700"
      :stroke-width="size * 0.012"
      stroke-linejoin="round"
      stroke-linecap="round"
    />
    <g
      v-for="car in orderedCars"
      :key="car.driverNumber"
      :transform="`translate(${car.x}, ${-car.y})`"
      class="cursor-pointer"
      @click="emit('select', car.driverNumber)"
    >
      <circle
        :r="car.driverNumber === highlightedDriver ? carRadius * 1.6 : carRadius"
        :fill="car.color"
        class="stroke-surface-0 dark:stroke-surface-900"
        :stroke-width="carRadius * 0.35"
      />
      <text
        :x="carRadius * 1.6"
        :y="fontSize * 0.35"
        :font-size="car.driverNumber === highlightedDriver ? fontSize * 1.3 : fontSize"
        :font-weight="car.driverNumber === highlightedDriver ? 900 : 700"
        class="fill-surface-700 dark:fill-surface-200"
      >
        {{ car.label }}
      </text>
    </g>
  </svg>
</template>
