<script setup lang="ts">
import { computed } from 'vue'
import Select from '@/volt/Select.vue'
import type { RankedDriver } from '@/utils/compare'

const driverId = defineModel<string | undefined>({ required: true })

const props = defineProps<{
  drivers: RankedDriver[]
  label: string
  color: string
  disabledDriverId?: string
}>()

const options = computed(() =>
  props.drivers.map(({ driver, team, points }) => ({
    value: driver.driverId,
    label: `${driver.givenName} ${driver.familyName}`,
    team,
    points,
    disabled: driver.driverId === props.disabledDriverId,
  })),
)
</script>

<template>
  <label class="flex flex-col gap-1 text-sm font-medium">
    <span class="flex items-center gap-2">
      <span class="size-3 rounded-full" :style="{ backgroundColor: color }" />
      {{ label }}
    </span>
    <Select
      v-model="driverId"
      :options="options"
      option-label="label"
      option-value="value"
      option-disabled="disabled"
      filter
      filter-placeholder="Buscar piloto"
      placeholder="Escolha um piloto"
      class="w-full"
    >
      <template #option="{ option }">
        <div class="flex w-full items-center justify-between gap-4">
          <span>
            {{ option.label }}
            <span class="text-xs text-muted-color">{{ option.team }}</span>
          </span>
          <span class="text-xs text-muted-color tabular-nums">{{ option.points }} pts</span>
        </div>
      </template>
    </Select>
  </label>
</template>
