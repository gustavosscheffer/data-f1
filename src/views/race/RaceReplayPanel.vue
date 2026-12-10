<script setup lang="ts">
import { computed, ref } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import Card from '@/volt/Card.vue'
import Message from '@/volt/Message.vue'
import Skeleton from '@/volt/Skeleton.vue'
import Button from '@/volt/Button.vue'
import AsyncState from '@/components/common/AsyncState.vue'
import RaceControlFeed from '@/components/replay/RaceControlFeed.vue'
import ReplayControls from '@/components/replay/ReplayControls.vue'
import ReplayLeaderboard from '@/components/replay/ReplayLeaderboard.vue'
import SessionStatusBar from '@/components/replay/SessionStatusBar.vue'
import TrackMap, { type CarMarker } from '@/components/replay/TrackMap.vue'
import { FIRST_OPENF1_SEASON, type SessionDriver } from '@/api/openf1'
import { useRaceSession } from '@/composables/useRaceSession'
import { useReplayClock } from '@/composables/useReplayClock'
import { useReplayPositions } from '@/composables/useReplayPositions'
import {
  lapsQuery,
  raceControlQuery,
  sessionDriversQuery,
  trackOutlineQuery,
  weatherQuery,
} from '@/queries/openf1'
import { getTotalLaps, teamColor } from '@/utils/analysis'
import { getCurrentLap, getLeaderboardAt, getRaceWindow } from '@/utils/replay'
import { getMessagesUntil, getTrackStatus, getWeatherAt } from '@/utils/raceControl'

const props = defineProps<{
  season: number
  round: number
}>()

const {
  hasTelemetry,
  session,
  sessionKey,
  isLoading: isLoadingSession,
  error: sessionError,
  reload: reloadSession,
} = useRaceSession(
  () => props.season,
  () => props.round,
)

const driversQ = useQuery(() => sessionDriversQuery(sessionKey.value, props.season))
const lapsQ = useQuery(() => lapsQuery(sessionKey.value, props.season))
const laps = computed(() => lapsQ.data.value ?? [])
const totalLaps = computed(() => getTotalLaps(laps.value))
const raceWindow = computed(() => getRaceWindow(laps.value))
const driversByNumber = computed(
  () => new Map((driversQ.data.value ?? []).map((d) => [d.driver_number, d])),
)

const outlineLap = computed(() => {
  const best = laps.value
    .filter((lap) => lap.lap_duration !== null && lap.date_start && !lap.is_pit_out_lap)
    .sort((a, b) => a.lap_duration! - b.lap_duration!)[0]
  if (!best) return undefined
  const start = Date.parse(best.date_start!)
  return { driver: best.driver_number, start, end: start + best.lap_duration! * 1000 }
})
const outlineQ = useQuery(() => trackOutlineQuery(sessionKey.value, outlineLap.value))

let isBufferingNow = () => false
const clock = useReplayClock(raceWindow, { canAdvance: () => !isBufferingNow() })
const replay = useReplayPositions(sessionKey, raceWindow, clock.currentTime, clock.speed)
isBufferingNow = () => replay.isBuffering.value

const { currentTime, isPlaying, speed, toggle, seek } = clock
const { positions, isBuffering, error: positionsError, retry: retryPositions } = replay

const highlightedDriver = ref<number | null>(null)
function select(driverNumber: number) {
  highlightedDriver.value = highlightedDriver.value === driverNumber ? null : driverNumber
}

const leaderboard = computed(() =>
  getLeaderboardAt(laps.value, currentTime.value)
    .map(({ driverNumber, lapsCompleted }) => ({
      driver: driversByNumber.value.get(driverNumber),
      lapsCompleted,
    }))
    .filter((entry): entry is { driver: SessionDriver; lapsCompleted: number } =>
      Boolean(entry.driver),
    ),
)
const currentLap = computed(() => getCurrentLap(laps.value, currentTime.value, totalLaps.value))

const cars = computed<CarMarker[]>(() =>
  [...positions.value].map(([driverNumber, point]) => {
    const driver = driversByNumber.value.get(driverNumber)
    return {
      driverNumber,
      label: driver?.name_acronym ?? String(driverNumber),
      color: teamColor(driver),
      ...point,
    }
  }),
)

const raceControlQ = useQuery(() => raceControlQuery(sessionKey.value, props.season))
const weatherQ = useQuery(() => weatherQuery(sessionKey.value, props.season))

const raceControl = computed(() => raceControlQ.data.value ?? [])
const messagesNow = computed(() => getMessagesUntil(raceControl.value, currentTime.value))
const trackStatus = computed(() => getTrackStatus(raceControl.value, currentTime.value))
const weatherNow = computed(() => getWeatherAt(weatherQ.data.value ?? [], currentTime.value))

const isLoadingBase = computed(
  () => driversQ.isPending.value || lapsQ.isPending.value || outlineQ.isPending.value,
)
const baseError = computed(
  () => driversQ.error.value ?? lapsQ.error.value ?? outlineQ.error.value ?? null,
)
function reloadBase() {
  void driversQ.refetch()
  void lapsQ.refetch()
  void outlineQ.refetch()
}
</script>

<template>
  <Message v-if="!hasTelemetry" severity="info">
    O replay usa dados da OpenF1, disponíveis a partir de {{ FIRST_OPENF1_SEASON }}.
  </Message>

  <AsyncState
    v-else
    :is-loading="isLoadingSession"
    :error="sessionError"
    :is-empty="!session"
    empty-message="Não encontramos os dados desta corrida na OpenF1 (ela pode não ter acontecido ainda)."
    @retry="reloadSession"
  >
    <template #loading>
      <Skeleton height="32rem" />
    </template>

    <AsyncState
      :is-loading="isLoadingBase"
      :error="baseError"
      :is-empty="!raceWindow || !outlineQ.data.value?.length"
      empty-message="A OpenF1 ainda não tem as posições desta corrida."
      @retry="reloadBase"
    >
      <template #loading>
        <p class="text-sm text-muted-color">Carregando o traçado e as voltas…</p>
        <Skeleton height="32rem" />
      </template>

      <Card>
        <template #content>
          <div class="flex flex-col gap-4">
            <ReplayControls
              v-if="raceWindow"
              v-model:speed="speed"
              :is-playing="isPlaying"
              :is-buffering="isBuffering"
              :current-time="currentTime"
              :start="raceWindow.start"
              :end="raceWindow.end"
              :current-lap="currentLap"
              :total-laps="totalLaps"
              @toggle="toggle"
              @seek="seek"
            />

            <SessionStatusBar :status="trackStatus" :weather="weatherNow" />

            <Message v-if="positionsError" severity="error">
              <div class="flex flex-wrap items-center justify-between gap-3">
                <span>Não foi possível carregar as posições deste trecho.</span>
                <Button
                  label="Tentar novamente"
                  size="small"
                  severity="danger"
                  @click="retryPositions"
                />
              </div>
            </Message>

            <div class="grid gap-4 lg:grid-cols-[minmax(0,1fr)_16rem]">
              <div class="relative aspect-[4/3] rounded-sm bg-surface-50 p-2 dark:bg-surface-950">
                <TrackMap
                  :outline="outlineQ.data.value ?? []"
                  :cars="cars"
                  :highlighted-driver="highlightedDriver"
                  @select="select"
                />
                <p
                  v-if="!isPlaying && currentTime === raceWindow?.start"
                  class="absolute inset-x-0 bottom-3 text-center text-sm text-muted-color"
                >
                  Aperte “Reproduzir” para começar. Clique num carro para destacá-lo.
                </p>
              </div>
              <ReplayLeaderboard
                :entries="leaderboard"
                :highlighted-driver="highlightedDriver"
                @select="select"
              />
            </div>

            <AsyncState
              :is-loading="raceControlQ.isPending.value"
              :error="raceControlQ.error.value"
              @retry="raceControlQ.refetch()"
            >
              <template #loading><Skeleton height="6rem" /></template>
              <RaceControlFeed
                :messages="messagesNow"
                :drivers-by-number="driversByNumber"
                :highlighted-driver="highlightedDriver"
                @select="select"
              />
            </AsyncState>
          </div>
        </template>
      </Card>
    </AsyncState>
  </AsyncState>
</template>
