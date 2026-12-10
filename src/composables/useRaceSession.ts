import { computed, toValue, type MaybeRefOrGetter } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { FIRST_OPENF1_SEASON } from '@/api/openf1'
import { scheduleQuery } from '@/queries/f1'
import { raceSessionsQuery } from '@/queries/openf1'
import { findSessionForRace } from '@/utils/analysis'

export function useRaceSession(season: MaybeRefOrGetter<number>, round: MaybeRefOrGetter<number>) {
  const hasTelemetry = computed(() => toValue(season) >= FIRST_OPENF1_SEASON)

  const { data: schedule } = useQuery(() => scheduleQuery(toValue(season)))
  const raceDate = computed(
    () => schedule.value?.find((race) => Number(race.round) === toValue(round))?.date,
  )

  const {
    data: sessions,
    error,
    isPending,
    refetch,
  } = useQuery(() => raceSessionsQuery(toValue(season), hasTelemetry.value))

  const session = computed(() =>
    sessions.value && raceDate.value
      ? findSessionForRace(sessions.value, raceDate.value)
      : undefined,
  )

  return {
    hasTelemetry,
    session,
    sessionKey: computed(() => session.value?.session_key),
    isLoading: computed(() => isPending.value || !raceDate.value),
    error,
    reload: () => void refetch(),
  }
}
