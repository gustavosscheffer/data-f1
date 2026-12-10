<script setup lang="ts">
export interface ComparisonRow {
  label: string
  a: number | null
  b: number | null
  better: 'higher' | 'lower'
}

const props = defineProps<{
  rows: ComparisonRow[]
  colorA: string
  colorB: string
}>()

defineSlots<{
  value?: (scope: { value: number; row: ComparisonRow }) => unknown
}>()

function winner(row: ComparisonRow): 'a' | 'b' | null {
  if (row.a === null || row.b === null || row.a === row.b) return null
  const aIsHigher = row.a > row.b
  return (row.better === 'higher') === aIsHigher ? 'a' : 'b'
}

function share(row: ComparisonRow, side: 'a' | 'b'): number {
  const a = row.a ?? 0
  const b = row.b ?? 0
  if (a + b === 0) return 50
  const ratio = side === 'a' ? a / (a + b) : b / (a + b)
  return (row.better === 'higher' ? ratio : 1 - ratio) * 100
}

function sideColor(row: ComparisonRow, side: 'a' | 'b') {
  return winner(row) === side ? (side === 'a' ? props.colorA : props.colorB) : undefined
}
</script>

<template>
  <ul class="flex flex-col gap-4">
    <li v-for="row in rows" :key="row.label" class="flex flex-col gap-1">
      <div class="grid grid-cols-[1fr_auto_1fr] items-baseline gap-4 tabular-nums">
        <span
          class="text-lg"
          :class="winner(row) === 'a' ? 'font-black' : 'text-muted-color'"
          :style="{ color: sideColor(row, 'a') }"
        >
          <template v-if="row.a === null">—</template>
          <slot v-else name="value" :value="row.a" :row="row">{{ row.a }}</slot>
        </span>
        <span class="text-center text-sm text-muted-color">{{ row.label }}</span>
        <span
          class="text-right text-lg"
          :class="winner(row) === 'b' ? 'font-black' : 'text-muted-color'"
          :style="{ color: sideColor(row, 'b') }"
        >
          <template v-if="row.b === null">—</template>
          <slot v-else name="value" :value="row.b" :row="row">{{ row.b }}</slot>
        </span>
      </div>
      <div class="flex h-1.5 overflow-hidden rounded-full bg-surface-100 dark:bg-surface-800">
        <div class="h-full" :style="{ width: `${share(row, 'a')}%`, backgroundColor: colorA }" />
        <div
          class="ml-auto h-full"
          :style="{ width: `${share(row, 'b')}%`, backgroundColor: colorB }"
        />
      </div>
    </li>
  </ul>
</template>
