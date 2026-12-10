<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router'
import { useQuery } from '@tanstack/vue-query'
import Select from '@/volt/Select.vue'
import Skeleton from '@/volt/Skeleton.vue'
import AsyncState from '@/components/common/AsyncState.vue'
import CountryFlag from '@/components/common/CountryFlag.vue'
import { ChevronLeft, ChevronRight } from '@lucide/vue'
import { FIRST_OPENF1_SEASON } from '@/api/openf1'
import { scheduleQuery } from '@/queries/f1'
import { formatSessionDateTime } from '@/utils/format'
import { getRaceStart } from '@/utils/race'

const props = defineProps<{
  season: number
  round: number
}>()

const route = useRoute()
const router = useRouter()

const {
  data: schedule,
  error: scheduleError,
  isPending: isLoadingSchedule,
  refetch: reloadSchedule,
} = useQuery(() => scheduleQuery(props.season))

const races = computed(() => schedule.value ?? [])
const race = computed(() => races.value.find((r) => Number(r.round) === props.round))
const previousRace = computed(() => races.value.find((r) => Number(r.round) === props.round - 1))
const nextRace = computed(() => races.value.find((r) => Number(r.round) === props.round + 1))

const roundOptions = computed(() =>
  races.value.map((r) => ({ label: `${r.round}. ${r.raceName}`, value: Number(r.round) })),
)

function linkToRound(round: number) {
  return { name: route.name, params: { season: props.season, round } }
}

function goToRound(round: number) {
  void router.push(linkToRound(round))
}

const tabs = computed(() => [
  { name: 'race', label: 'Resultados' },
  ...(props.season >= FIRST_OPENF1_SEASON
    ? [
        { name: 'race-analysis', label: 'Análise' },
        { name: 'race-replay', label: 'Replay' },
      ]
    : []),
])
</script>

<template>
  <div class="mx-auto flex max-w-5xl flex-col gap-6">
    <AsyncState
      :is-loading="isLoadingSchedule"
      :error="scheduleError"
      :is-empty="!race"
      :empty-message="`Não encontramos a etapa ${round} da temporada ${season}.`"
      @retry="reloadSchedule()"
    >
      <template #loading>
        <Skeleton height="6rem" />
      </template>

      <header class="flex flex-col gap-4">
        <nav class="flex flex-wrap items-center justify-between gap-2 text-sm">
          <RouterLink
            v-if="previousRace"
            :to="linkToRound(round - 1)"
            class="order-2 inline-flex items-center gap-1 text-muted-color hover:text-primary sm:order-none"
          >
            <ChevronLeft class="size-4" aria-hidden="true" />
            <span class="sr-only">Etapa anterior:</span>
            {{ previousRace.raceName }}
          </RouterLink>
          <span v-else />
          <Select
            :model-value="round"
            :options="roundOptions"
            option-label="label"
            option-value="value"
            aria-label="Ir para etapa"
            class="order-1 w-full sm:order-none sm:w-64"
            @update:model-value="goToRound"
          />
          <RouterLink
            v-if="nextRace"
            :to="linkToRound(round + 1)"
            class="order-3 inline-flex items-center gap-1 text-muted-color hover:text-primary sm:order-none"
          >
            <span class="sr-only">Próxima etapa:</span>
            {{ nextRace.raceName }}
            <ChevronRight class="size-4" aria-hidden="true" />
          </RouterLink>
          <span v-else />
        </nav>

        <div v-if="race">
          <p class="font-display text-sm font-semibold tracking-[0.2em] text-primary uppercase">
            Etapa {{ race.round }} · {{ race.season }}
          </p>
          <h1
            class="flex items-center gap-3 font-display text-3xl leading-none font-extrabold text-surface-900 uppercase italic sm:text-5xl dark:text-surface-0"
          >
            <CountryFlag :country="race.Circuit.Location.country" class="text-2xl sm:text-3xl" />
            {{ race.raceName }}
          </h1>
          <p class="mt-2 text-muted-color">
            {{ race.Circuit.circuitName }} — {{ race.Circuit.Location.locality }},
            {{ race.Circuit.Location.country }} ·
            <span class="capitalize">{{ formatSessionDateTime(getRaceStart(race)) }}</span>
          </p>
        </div>

        <nav
          v-if="tabs.length > 1"
          class="flex gap-1 overflow-x-auto border-b border-surface-200 dark:border-surface-700"
          aria-label="Seções da corrida"
        >
          <RouterLink
            v-for="tab in tabs"
            :key="tab.name"
            :to="{ name: tab.name, params: { season, round } }"
            class="-mb-px border-b-2 border-transparent px-4 py-2 font-display text-base font-semibold tracking-wide whitespace-nowrap text-muted-color uppercase hover:text-surface-900 dark:hover:text-surface-0"
            exact-active-class="border-primary! text-primary!"
          >
            {{ tab.label }}
          </RouterLink>
        </nav>
      </header>

      <RouterView />
    </AsyncState>
  </div>
</template>
