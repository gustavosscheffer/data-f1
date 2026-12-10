<script setup lang="ts">
import { computed } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import Card from '@/volt/Card.vue'
import Message from '@/volt/Message.vue'
import Skeleton from '@/volt/Skeleton.vue'
import AsyncState from '@/components/common/AsyncState.vue'
import PageHeader from '@/components/common/PageHeader.vue'
import ComparisonControls from '@/components/compare/ComparisonControls.vue'
import PointsProgressChart from '@/components/compare/PointsProgressChart.vue'
import StatComparison, { type ComparisonRow } from '@/components/compare/StatComparison.vue'
import { COMPARE_COLORS } from '@/components/compare/compareColors'
import DriverLink from '@/components/driver/DriverLink.vue'
import { useDarkMode } from '@/composables/useDarkMode'
import { useRouteQuery } from '@/composables/useRouteQuery'
import { seasonResultsQuery, seasonSprintsQuery, seasonsQuery } from '@/queries/f1'
import {
  getCompletedRounds,
  getCumulativePoints,
  getHeadToHead,
  getSeasonStats,
  rankDrivers,
} from '@/utils/compare'

const seasonParam = useRouteQuery('temporada')
const driverAParam = useRouteQuery('a')
const driverBParam = useRouteQuery('b')

const { data: seasons, isPending: isLoadingSeasons } = useQuery(seasonsQuery())

const season = computed<number | undefined>({
  get: () => Number(seasonParam.value) || seasons.value?.[0],
  set: (value) => (seasonParam.value = value === undefined ? undefined : String(value)),
})

const {
  data: results,
  error: resultsError,
  isPending: isLoadingResults,
  refetch: reloadResults,
} = useQuery(() => seasonResultsQuery(season.value))
const { data: sprints } = useQuery(() => seasonSprintsQuery(season.value))

const ranked = computed(() => rankDrivers(results.value ?? [], sprints.value ?? []))

function pickDriver(param: string | undefined, fallbackIndex: number, otherId?: string) {
  const isValid = param !== otherId && ranked.value.some(({ driver }) => driver.driverId === param)
  if (param && isValid) return param
  return ranked.value.filter(({ driver }) => driver.driverId !== otherId)[fallbackIndex]?.driver
    .driverId
}

const driverA = computed<string | undefined>({
  get: () => pickDriver(driverAParam.value, 0),
  set: (value) => (driverAParam.value = value),
})
const driverB = computed<string | undefined>({
  get: () => pickDriver(driverBParam.value, 0, driverA.value),
  set: (value) => (driverBParam.value = value),
})

const rankedA = computed(() => ranked.value.find(({ driver }) => driver.driverId === driverA.value))
const rankedB = computed(() => ranked.value.find(({ driver }) => driver.driverId === driverB.value))

const { isDark } = useDarkMode()
const colorA = computed(() => COMPARE_COLORS.a[isDark.value ? 'dark' : 'light'])
const colorB = computed(() => COMPARE_COLORS.b[isDark.value ? 'dark' : 'light'])

const rows = computed<ComparisonRow[]>(() => {
  if (!driverA.value || !driverB.value || !results.value) return []
  const all = results.value
  const a = getSeasonStats(all, sprints.value ?? [], driverA.value)
  const b = getSeasonStats(all, sprints.value ?? [], driverB.value)
  const h2h = getHeadToHead(all, driverA.value, driverB.value)

  return [
    { label: 'Pontos', a: a.points, b: b.points, better: 'higher' },
    { label: 'Chegou à frente', a: h2h.a, b: h2h.b, better: 'higher' },
    { label: 'Vitórias', a: a.wins, b: b.wins, better: 'higher' },
    { label: 'Pódios', a: a.podiums, b: b.podiums, better: 'higher' },
    { label: 'Poles', a: a.poles, b: b.poles, better: 'higher' },
    { label: 'Melhor resultado', a: a.bestFinish, b: b.bestFinish, better: 'lower' },
    { label: 'Posição média', a: a.averageFinish, b: b.averageFinish, better: 'lower' },
    { label: 'Abandonos', a: a.dnfs, b: b.dnfs, better: 'lower' },
    { label: 'Corridas', a: a.races, b: b.races, better: 'higher' },
  ]
})

const POSITION_ROWS = new Set(['Melhor resultado', 'Posição média'])

const completedRounds = computed(() => getCompletedRounds(results.value ?? []))
const chartSeries = computed(() => {
  const rounds = completedRounds.value.map(({ round }) => round)
  return [
    { side: rankedA.value, color: colorA.value },
    { side: rankedB.value, color: colorB.value },
  ]
    .filter(({ side }) => side !== undefined)
    .map(({ side, color }) => ({
      label: side!.driver.familyName,
      color,
      data: getCumulativePoints(
        results.value ?? [],
        sprints.value ?? [],
        side!.driver.driverId,
        rounds,
      ),
    }))
})
</script>

<template>
  <div class="mx-auto flex max-w-5xl flex-col gap-6">
    <PageHeader
      eyebrow="Head to head"
      title="Comparar pilotos"
      subtitle="Dois pilotos lado a lado numa temporada."
    />

    <Card>
      <template #content>
        <ComparisonControls
          v-model:season="season"
          v-model:driver-a="driverA"
          v-model:driver-b="driverB"
          :seasons="seasons ?? []"
          :drivers="ranked"
          :color-a="colorA"
          :color-b="colorB"
          :loading-seasons="isLoadingSeasons"
        />
      </template>
    </Card>

    <AsyncState
      :is-loading="isLoadingResults"
      :error="resultsError"
      :is-empty="!results?.length"
      :empty-message="`Ainda não há resultados para a temporada ${season}.`"
      @retry="reloadResults()"
    >
      <template #loading>
        <p class="text-sm text-muted-color">
          Carregando todos os resultados da temporada (a primeira vez pode levar alguns segundos)…
        </p>
        <Skeleton height="20rem" />
        <Skeleton height="24rem" />
      </template>

      <Message v-if="ranked.length < 2" severity="info">
        A temporada precisa de pelo menos dois pilotos para comparar.
      </Message>

      <template v-else>
        <Card>
          <template #content>
            <div class="mb-6 grid grid-cols-2 gap-4">
              <div v-if="rankedA" class="border-l-4 pl-3" :style="{ borderColor: colorA }">
                <DriverLink :driver="rankedA.driver" class="text-xl" />
                <p class="text-sm text-muted-color">{{ rankedA.team }}</p>
              </div>
              <div
                v-if="rankedB"
                class="border-r-4 pr-3 text-right"
                :style="{ borderColor: colorB }"
              >
                <DriverLink :driver="rankedB.driver" class="text-xl" />
                <p class="text-sm text-muted-color">{{ rankedB.team }}</p>
              </div>
            </div>

            <StatComparison :rows="rows" :color-a="colorA" :color-b="colorB">
              <template #value="{ value, row }">
                {{ POSITION_ROWS.has(row.label) ? `${value.toLocaleString('pt-BR')}º` : value }}
              </template>
            </StatComparison>
          </template>
        </Card>

        <Card>
          <template #title>Pontos ao longo da temporada</template>
          <template #content>
            <PointsProgressChart
              :labels="completedRounds.map(({ round }) => String(round))"
              :titles="completedRounds.map(({ round, raceName }) => `${round}. ${raceName}`)"
              :series="chartSeries"
            />
          </template>
        </Card>
      </template>
    </AsyncState>
  </div>
</template>
