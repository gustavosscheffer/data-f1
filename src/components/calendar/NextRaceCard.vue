<script setup lang="ts">
import { computed } from 'vue'
import Card from '@/volt/Card.vue'
import Tag from '@/volt/Tag.vue'
import CountryFlag from '@/components/common/CountryFlag.vue'
import type { Race } from '@/api/jolpica'
import { useCountdown } from '@/composables/useCountdown'
import { getRaceSessions, getRaceStart, isSprintWeekend } from '@/utils/race'
import { formatSessionDateTime, padTwo } from '@/utils/format'

const props = defineProps<{ race: Race }>()

const sessions = computed(() => getRaceSessions(props.race))
const { parts, isFinished } = useCountdown(() => getRaceStart(props.race))

const countdownBlocks = computed(() => [
  { label: 'dias', value: parts.value.days },
  { label: 'horas', value: parts.value.hours },
  { label: 'min', value: parts.value.minutes },
  { label: 'seg', value: parts.value.seconds },
])
</script>

<template>
  <Card class="overflow-hidden border-l-4 border-l-primary">
    <template #content>
      <div class="grid gap-6 lg:grid-cols-2">
        <div class="flex flex-col gap-4">
          <div class="flex flex-wrap items-center gap-2">
            <Tag value="Próxima corrida" />
            <Tag v-if="isSprintWeekend(race)" value="Sprint" severity="warn" />
          </div>

          <div>
            <p class="text-sm text-muted-color">Etapa {{ race.round }} · {{ race.season }}</p>
            <h2
              class="flex items-center gap-3 font-display text-4xl leading-none font-extrabold text-surface-900 uppercase italic sm:text-5xl dark:text-surface-0"
            >
              <CountryFlag :country="race.Circuit.Location.country" class="text-2xl" />
              {{ race.raceName }}
            </h2>
            <p class="text-muted-color">
              {{ race.Circuit.circuitName }} — {{ race.Circuit.Location.locality }},
              {{ race.Circuit.Location.country }}
            </p>
          </div>

          <p v-if="isFinished" class="text-xl font-semibold text-primary">Corrida em andamento!</p>
          <div v-else class="flex gap-3">
            <div
              v-for="block in countdownBlocks"
              :key="block.label"
              class="flex w-16 flex-col items-center bg-surface-900 py-2 text-surface-0 chamfer-sm dark:bg-surface-0 dark:text-surface-950"
            >
              <span class="num text-3xl leading-none">
                {{ padTwo(block.value) }}
              </span>
              <span class="font-display text-xs tracking-wider uppercase opacity-70">{{
                block.label
              }}</span>
            </div>
          </div>
        </div>

        <ul class="divide-y divide-surface-200 text-sm dark:divide-surface-700">
          <li
            v-for="session in sessions"
            :key="session.label"
            class="flex justify-between gap-4 py-2"
            :class="{ 'font-bold text-primary': session.label === 'Corrida' }"
          >
            <span>{{ session.label }}</span>
            <span class="capitalize tabular-nums">{{ formatSessionDateTime(session.start) }}</span>
          </li>
        </ul>
      </div>
    </template>
  </Card>
</template>
