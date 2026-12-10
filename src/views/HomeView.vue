<script setup lang="ts">
import { computed } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import Skeleton from '@/volt/Skeleton.vue'
import AsyncState from '@/components/common/AsyncState.vue'
import PageHeader from '@/components/common/PageHeader.vue'
import NextRaceCard from '@/components/calendar/NextRaceCard.vue'
import ChampionHero from '@/components/home/ChampionHero.vue'
import LastRaceCard from '@/components/home/LastRaceCard.vue'
import QuickLinks from '@/components/home/QuickLinks.vue'
import SeasonProgress from '@/components/home/SeasonProgress.vue'
import TopStandings, { type StandingItem } from '@/components/home/TopStandings.vue'
import {
  constructorStandingsQuery,
  driverStandingsQuery,
  raceResultsQuery,
  scheduleQuery,
} from '@/queries/f1'
import { findLastFinishedRace, findNextRace } from '@/utils/race'

const TOP = 5

const schedule = useQuery(scheduleQuery('current'))
const races = computed(() => schedule.data.value ?? [])
const season = computed(() => {
  const value = races.value[0]?.season
  return value ? Number(value) : undefined
})
const nextRace = computed(() => findNextRace(races.value))
const lastRace = computed(() => findLastFinishedRace(races.value))
const isSeasonOver = computed(() => races.value.length > 0 && !nextRace.value)

const drivers = useQuery(() => driverStandingsQuery(season.value))
const constructors = useQuery(() => constructorStandingsQuery(season.value))

const lastResults = useQuery(() => ({
  ...raceResultsQuery(Number(lastRace.value?.season), Number(lastRace.value?.round)),
  enabled: lastRace.value !== undefined,
}))

const driverItems = computed<StandingItem[]>(() =>
  (drivers.data.value ?? []).slice(0, TOP).map((standing) => {
    const teams = standing.Constructors
    return {
      key: standing.Driver.driverId,
      position: standing.positionText,
      name: `${standing.Driver.givenName} ${standing.Driver.familyName}`,
      detail: teams.map((team) => team.name).join(' / '),
      points: standing.points,
      constructorId: teams[teams.length - 1]?.constructorId,
      nationality: standing.Driver.nationality,
      to: { name: 'driver', params: { driverId: standing.Driver.driverId } },
    }
  }),
)

const constructorItems = computed<StandingItem[]>(() =>
  (constructors.data.value ?? []).slice(0, TOP).map((standing) => ({
    key: standing.Constructor.constructorId,
    position: standing.positionText,
    name: standing.Constructor.name,
    detail: `${standing.wins} vitórias`,
    points: standing.points,
    constructorId: standing.Constructor.constructorId,
  })),
)

const standingsError = computed(() => drivers.error.value ?? constructors.error.value)
const isLoadingStandings = computed(() => drivers.isPending.value || constructors.isPending.value)

function reloadStandings() {
  void drivers.refetch()
  void constructors.refetch()
}
</script>

<template>
  <div class="mx-auto flex max-w-6xl flex-col gap-6">
    <PageHeader
      eyebrow="Campeonato mundial"
      :subtitle="
        isSeasonOver
          ? 'Temporada encerrada: o resumo do campeonato.'
          : 'O que está rolando na temporada.'
      "
    >
      <template #title>
        Fórmula 1 <span v-if="season" class="text-primary">{{ season }}</span>
      </template>
    </PageHeader>

    <AsyncState
      :is-loading="schedule.isPending.value"
      :error="schedule.error.value"
      :is-empty="!races.length"
      empty-message="O calendário desta temporada ainda não foi publicado."
      @retry="schedule.refetch()"
    >
      <template #loading>
        <Skeleton height="16rem" />
        <div class="grid gap-6 lg:grid-cols-3">
          <Skeleton height="18rem" class="lg:col-span-2" />
          <Skeleton height="18rem" />
        </div>
      </template>

      <NextRaceCard v-if="nextRace" :race="nextRace" />
      <template v-else-if="isSeasonOver">
        <Skeleton v-if="isLoadingStandings" height="16rem" />
        <ChampionHero
          v-else
          :season="String(season)"
          :drivers="drivers.data.value ?? []"
          :constructors="constructors.data.value ?? []"
        />
      </template>

      <div class="grid gap-6 lg:grid-cols-3">
        <div v-if="lastRace" class="lg:col-span-2">
          <AsyncState
            :is-loading="lastResults.isPending.value"
            :error="lastResults.error.value"
            @retry="lastResults.refetch()"
          >
            <template #loading><Skeleton height="18rem" /></template>
            <LastRaceCard :race="lastRace" :results="lastResults.data.value ?? []" />
          </AsyncState>
        </div>
        <SeasonProgress :races="races" :class="{ 'lg:col-span-3': !lastRace }" />
      </div>

      <AsyncState
        :is-loading="isLoadingStandings"
        :error="standingsError"
        :is-empty="!driverItems.length"
        empty-message="A classificação aparece depois da primeira corrida."
        @retry="reloadStandings"
      >
        <template #loading>
          <div class="grid gap-6 md:grid-cols-2">
            <Skeleton height="20rem" />
            <Skeleton height="20rem" />
          </div>
        </template>
        <div class="grid gap-6 md:grid-cols-2">
          <TopStandings title="Pilotos" :items="driverItems" />
          <TopStandings
            v-if="constructorItems.length"
            title="Construtores"
            :items="constructorItems"
          />
        </div>
      </AsyncState>

      <QuickLinks />
    </AsyncState>
  </div>
</template>
