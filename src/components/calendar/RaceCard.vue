<script setup lang="ts">
import { computed } from 'vue'
import Card from '@/volt/Card.vue'
import Tag from '@/volt/Tag.vue'
import CountryFlag from '@/components/common/CountryFlag.vue'
import type { Race } from '@/api/jolpica'
import { getRaceStart, getWeekendStart, isSprintWeekend, type RaceStatus } from '@/utils/race'
import { formatDateRange } from '@/utils/format'

const props = defineProps<{
  race: Race
  status: RaceStatus
}>()

const dateRange = computed(() =>
  formatDateRange(getWeekendStart(props.race), getRaceStart(props.race)),
)

const statusTag = computed(() => {
  switch (props.status) {
    case 'finished':
      return { label: 'Concluída', severity: 'secondary' }
    case 'next':
      return { label: 'Próxima', severity: undefined }
    default:
      return null
  }
})
</script>

<template>
  <Card
    class="h-full transition-colors hover:border-surface-300 dark:hover:border-surface-600"
    :class="{
      'bg-surface-50! dark:bg-surface-900/60!': status === 'finished',
      'ring-2 ring-primary': status === 'next',
    }"
  >
    <template #content>
      <div class="flex h-full flex-col gap-3">
        <div class="flex items-center justify-between gap-2">
          <span
            class="flex items-center gap-2 font-display text-sm font-semibold tracking-[0.2em] uppercase"
          >
            <CountryFlag :country="race.Circuit.Location.country" class="text-base" />
            <span class="text-muted-color">Etapa {{ race.round }}</span>
          </span>
          <div class="flex gap-1">
            <Tag v-if="isSprintWeekend(race)" value="Sprint" severity="warn" />
            <Tag v-if="statusTag" :value="statusTag.label" :severity="statusTag.severity" />
          </div>
        </div>

        <div>
          <h3
            class="font-display text-2xl leading-tight font-bold text-surface-900 uppercase italic dark:text-surface-0"
          >
            {{ race.raceName }}
          </h3>
          <p class="text-sm text-muted-color">{{ race.Circuit.circuitName }}</p>
        </div>

        <div class="mt-auto flex items-end justify-between gap-2 text-sm">
          <span>{{ race.Circuit.Location.locality }}, {{ race.Circuit.Location.country }}</span>
          <span class="font-semibold whitespace-nowrap">{{ dateRange }}</span>
        </div>
      </div>
    </template>
  </Card>
</template>
