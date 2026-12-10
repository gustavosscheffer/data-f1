<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { ChevronRight } from '@lucide/vue'
import Card from '@/volt/Card.vue'
import CountryFlag from '@/components/common/CountryFlag.vue'
import SectionTitle from '@/components/common/SectionTitle.vue'
import type { Race } from '@/api/jolpica'
import { formatDateRange } from '@/utils/format'
import { getRaceStart, getSeasonProgress, getWeekendStart, isRaceFinished } from '@/utils/race'

const props = defineProps<{ races: Race[] }>()

const progress = computed(() => getSeasonProgress(props.races))
const isOver = computed(
  () => progress.value.total > 0 && progress.value.finished === progress.value.total,
)

const highlighted = computed(() =>
  isOver.value
    ? props.races.slice(-3).reverse()
    : props.races.filter((race) => !isRaceFinished(race)).slice(0, 3),
)
</script>

<template>
  <Card class="h-full">
    <template #content>
      <div class="flex flex-col gap-4">
        <div class="flex items-center justify-between">
          <SectionTitle>Temporada</SectionTitle>
          <RouterLink
            :to="{ name: 'calendar' }"
            class="inline-flex items-center gap-0.5 text-sm font-semibold text-primary hover:underline"
          >
            Calendário <ChevronRight class="size-4" aria-hidden="true" />
          </RouterLink>
        </div>

        <div>
          <p class="flex items-baseline justify-between text-sm">
            <span>
              <span class="num text-3xl text-surface-900 dark:text-surface-0">
                {{ progress.finished }}
              </span>
              <span class="text-muted-color"> de {{ progress.total }} etapas</span>
            </span>
            <span class="num text-lg">{{ progress.percent }}%</span>
          </p>
          <div
            class="mt-2 h-2 -skew-x-12 overflow-hidden bg-surface-100 dark:bg-surface-800"
            role="progressbar"
            :aria-valuenow="progress.finished"
            aria-valuemin="0"
            :aria-valuemax="progress.total"
            aria-label="Etapas concluídas"
          >
            <div class="h-full bg-primary" :style="{ width: `${progress.percent}%` }" />
          </div>
        </div>

        <div>
          <h3 class="pb-1 text-xs font-semibold tracking-wide text-muted-color uppercase">
            {{ isOver ? 'Últimas etapas' : 'Próximas etapas' }}
          </h3>
          <ul class="divide-y divide-surface-200 dark:divide-surface-800">
            <li v-for="race in highlighted" :key="race.round">
              <RouterLink
                :to="{ name: 'race', params: { season: race.season, round: race.round } }"
                class="flex items-center gap-3 py-2 text-sm hover:text-primary"
              >
                <CountryFlag :country="race.Circuit.Location.country" />
                <span class="min-w-0 flex-1 truncate font-semibold">{{ race.raceName }}</span>
                <span class="whitespace-nowrap text-muted-color">
                  {{ formatDateRange(getWeekendStart(race), getRaceStart(race)) }}
                </span>
              </RouterLink>
            </li>
          </ul>
        </div>
      </div>
    </template>
  </Card>
</template>
