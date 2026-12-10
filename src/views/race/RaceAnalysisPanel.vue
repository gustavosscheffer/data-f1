<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import Card from '@/volt/Card.vue'
import Message from '@/volt/Message.vue'
import MultiSelect from '@/volt/MultiSelect.vue'
import Skeleton from '@/volt/Skeleton.vue'
import ToggleSwitch from '@/volt/ToggleSwitch.vue'
import AsyncState from '@/components/common/AsyncState.vue'
import LapTimesChart from '@/components/analysis/LapTimesChart.vue'
import PositionsChart from '@/components/analysis/PositionsChart.vue'
import TyreStrategy from '@/components/analysis/TyreStrategy.vue'
import { FIRST_OPENF1_SEASON, type SessionDriver } from '@/api/openf1'
import { raceResultsQuery } from '@/queries/f1'
import { useRaceSession } from '@/composables/useRaceSession'
import { lapsQuery, pitStopsQuery, sessionDriversQuery, stintsQuery } from '@/queries/openf1'
import {
  formatLapTime,
  getBestLap,
  getFinishingOrder,
  getPositionsByLap,
  getTotalLaps,
  pitStopDuration,
} from '@/utils/analysis'

const props = defineProps<{
  season: number
  round: number
}>()

const {
  hasTelemetry,
  session,
  sessionKey,
  isLoading: isLoadingSessions,
  error: sessionsError,
  reload: reloadSessions,
} = useRaceSession(
  () => props.season,
  () => props.round,
)

const driversQ = useQuery(() => sessionDriversQuery(sessionKey.value, props.season))
const lapsQ = useQuery(() => lapsQuery(sessionKey.value, props.season))
const stintsQ = useQuery(() => stintsQuery(sessionKey.value, props.season))
const pitsQ = useQuery(() => pitStopsQuery(sessionKey.value, props.season))

const queries = [driversQ, lapsQ, stintsQ, pitsQ]
const isLoadingSession = computed(() => queries.some((q) => q.isPending.value))
const sessionError = computed(() => queries.find((q) => q.error.value)?.error.value ?? null)
function reloadSession() {
  queries.forEach((q) => void q.refetch())
}

const laps = computed(() => lapsQ.data.value ?? [])
const pitStops = computed(() => pitsQ.data.value ?? [])
const totalLaps = computed(() => getTotalLaps(laps.value))
const positions = computed(() => getPositionsByLap(laps.value))

const driversByNumber = computed(
  () => new Map((driversQ.data.value ?? []).map((d) => [d.driver_number, d])),
)
const { data: officialResults } = useQuery(() => raceResultsQuery(props.season, props.round))

const finishingOrder = computed(() =>
  officialResults.value?.length
    ? officialResults.value.map((result) => Number(result.number))
    : getFinishingOrder(laps.value),
)

const orderedDrivers = computed<SessionDriver[]>(() => {
  const order = finishingOrder.value
  const known = order
    .map((number) => driversByNumber.value.get(number))
    .filter((d): d is SessionDriver => d !== undefined)
  const missing = (driversQ.data.value ?? []).filter((d) => !order.includes(d.driver_number))
  return [...known, ...missing]
})

const selectedDrivers = ref<number[]>([])
const hidePitLaps = ref(true)
const hideFirstLap = ref(true)

watch(
  orderedDrivers,
  (drivers) => {
    selectedDrivers.value = drivers.slice(0, 3).map((d) => d.driver_number)
  },
  { immediate: true },
)

const driverOptions = computed(() =>
  orderedDrivers.value.map((d) => ({
    value: d.driver_number,
    label: `${d.name_acronym} — ${d.full_name}`,
  })),
)
const selectedDriverObjects = computed(() =>
  selectedDrivers.value
    .map((number) => driversByNumber.value.get(number))
    .filter((d): d is SessionDriver => d !== undefined),
)

const fastestLap = computed(() => {
  const best = orderedDrivers.value
    .map((driver) => ({ driver, lap: getBestLap(laps.value, driver.driver_number) }))
    .filter((entry) => entry.lap)
    .sort((a, b) => a.lap!.lap_duration! - b.lap!.lap_duration!)[0]
  return best
})
const fastestPit = computed(
  () =>
    pitStops.value
      .map((pit) => ({ pit, duration: pitStopDuration(pit) }))
      .filter((entry) => entry.duration)
      .sort((a, b) => a.duration!.seconds - b.duration!.seconds)[0],
)
</script>

<template>
  <Message v-if="!hasTelemetry" severity="info">
    A análise detalhada usa dados da OpenF1, disponíveis a partir de {{ FIRST_OPENF1_SEASON }}.
  </Message>

  <AsyncState
    v-else
    :is-loading="isLoadingSessions"
    :error="sessionsError"
    :is-empty="!session"
    empty-message="Não encontramos os dados desta corrida na OpenF1 (ela pode não ter acontecido ainda)."
    @retry="reloadSessions"
  >
    <template #loading>
      <Skeleton height="24rem" />
    </template>

    <AsyncState
      :is-loading="isLoadingSession"
      :error="sessionError"
      :is-empty="!laps.length"
      empty-message="A OpenF1 ainda não tem as voltas desta corrida."
      @retry="reloadSession"
    >
      <template #loading>
        <p class="text-sm text-muted-color">Carregando voltas, pneus e pit stops…</p>
        <Skeleton height="24rem" />
        <Skeleton height="28rem" />
      </template>

      <div class="flex flex-col gap-6">
        <section class="grid gap-4 sm:grid-cols-3">
          <div class="border-l-2 border-primary bg-surface-100 p-4 chamfer-sm dark:bg-surface-800">
            <p class="font-display text-sm tracking-wider text-muted-color uppercase">Voltas</p>
            <p class="num text-4xl leading-none">{{ totalLaps }}</p>
          </div>
          <div
            v-if="fastestLap"
            class="border-l-2 border-primary bg-surface-100 p-4 chamfer-sm dark:bg-surface-800"
          >
            <p class="font-display text-sm tracking-wider text-muted-color uppercase">
              Volta mais rápida
            </p>
            <p class="num text-4xl leading-none">
              {{ formatLapTime(fastestLap.lap!.lap_duration!) }}
            </p>
            <p class="text-sm">
              {{ fastestLap.driver.name_acronym }} · volta {{ fastestLap.lap!.lap_number }}
            </p>
          </div>
          <div
            v-if="fastestPit"
            class="border-l-2 border-primary bg-surface-100 p-4 chamfer-sm dark:bg-surface-800"
          >
            <p class="font-display text-sm tracking-wider text-muted-color uppercase">
              Pit stop mais rápido ({{ fastestPit.duration!.kind }})
            </p>
            <p class="num text-4xl leading-none">{{ fastestPit.duration!.seconds.toFixed(1) }}s</p>
            <p class="text-sm">
              {{ driversByNumber.get(fastestPit.pit.driver_number)?.name_acronym }} · volta
              {{ fastestPit.pit.lap_number }}
            </p>
          </div>
        </section>

        <Card>
          <template #title>Tempos de volta</template>
          <template #content>
            <div class="mb-4 flex flex-wrap items-center gap-4">
              <MultiSelect
                v-model="selectedDrivers"
                :options="driverOptions"
                option-label="label"
                option-value="value"
                filter
                :max-selected-labels="4"
                placeholder="Escolha os pilotos"
                aria-label="Pilotos no gráfico"
                class="w-full sm:w-96"
              />
              <label class="flex items-center gap-2 text-sm">
                <ToggleSwitch v-model="hidePitLaps" />
                Ocultar voltas de box
              </label>
              <label class="flex items-center gap-2 text-sm">
                <ToggleSwitch v-model="hideFirstLap" />
                Ocultar 1ª volta
              </label>
            </div>
            <LapTimesChart
              :laps="laps"
              :pit-stops="pitStops"
              :drivers="selectedDriverObjects"
              :total-laps="totalLaps"
              :options="{ hidePitLaps, hideFirstLap }"
            />
          </template>
        </Card>

        <Card>
          <template #title>Posições volta a volta</template>
          <template #content>
            <PositionsChart
              :positions="positions"
              :drivers="orderedDrivers"
              :total-laps="totalLaps"
            />
            <p class="mt-2 text-xs text-muted-color">
              Posição na pista ao fim de cada volta. A classificação final pode ser diferente por
              causa de punições aplicadas depois da corrida.
            </p>
          </template>
        </Card>

        <Card>
          <template #title>Estratégia de pneus</template>
          <template #content>
            <TyreStrategy
              :stints="stintsQ.data.value ?? []"
              :pit-stops="pitStops"
              :drivers="orderedDrivers"
              :total-laps="totalLaps"
            />
          </template>
        </Card>
      </div>
    </AsyncState>
  </AsyncState>
</template>
