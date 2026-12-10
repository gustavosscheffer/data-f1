import { queryOptions } from '@tanstack/vue-query'
import {
  getLaps,
  getLocations,
  getPitStops,
  getRaceControl,
  getWeather,
  getRaceSessions,
  getSessionDrivers,
  getStints,
} from '@/api/openf1'
import { staleTimeFor } from './staleTime'
import { CHUNK_MS, groupByDriver } from '@/utils/replay'

export const openf1Keys = {
  all: ['openf1'] as const,
  raceSessions: (year: number) => [...openf1Keys.all, 'race-sessions', year] as const,
  session: (sessionKey: number | undefined, resource: string) =>
    [...openf1Keys.all, 'session', sessionKey, resource] as const,
}

export function raceSessionsQuery(year: number, enabled = true) {
  return queryOptions({
    queryKey: openf1Keys.raceSessions(year),
    queryFn: () => getRaceSessions(year),
    enabled,
    ...staleTimeFor(year),
  })
}

function sessionResourceQuery<T>(
  resource: string,
  fetcher: (sessionKey: number) => Promise<T>,
  sessionKey: number | undefined,
  season: number,
) {
  return queryOptions({
    queryKey: openf1Keys.session(sessionKey, resource),
    queryFn: () => fetcher(sessionKey!),
    enabled: sessionKey !== undefined,
    ...staleTimeFor(season),
  })
}

export const sessionDriversQuery = (sessionKey: number | undefined, season: number) =>
  sessionResourceQuery('drivers', getSessionDrivers, sessionKey, season)

export const lapsQuery = (sessionKey: number | undefined, season: number) =>
  sessionResourceQuery('laps', getLaps, sessionKey, season)

export const stintsQuery = (sessionKey: number | undefined, season: number) =>
  sessionResourceQuery('stints', getStints, sessionKey, season)

export const pitStopsQuery = (sessionKey: number | undefined, season: number) =>
  sessionResourceQuery('pit', getPitStops, sessionKey, season)

export const weatherQuery = (sessionKey: number | undefined, season: number) =>
  sessionResourceQuery('weather', getWeather, sessionKey, season)

export const raceControlQuery = (sessionKey: number | undefined, season: number) =>
  sessionResourceQuery('race-control', getRaceControl, sessionKey, season)

export function locationChunkQuery(sessionKey: number, raceStart: number, chunkIndex: number) {
  const from = raceStart + chunkIndex * CHUNK_MS
  return queryOptions({
    queryKey: [...openf1Keys.session(sessionKey, 'location'), chunkIndex] as const,
    queryFn: async () =>
      groupByDriver(await getLocations(sessionKey, new Date(from), new Date(from + CHUNK_MS))),
    staleTime: Infinity,
    gcTime: 2 * 60 * 1000,
  })
}

export function trackOutlineQuery(
  sessionKey: number | undefined,
  lap: { driver: number; start: number; end: number } | undefined,
) {
  return queryOptions({
    queryKey: [...openf1Keys.session(sessionKey, 'outline'), lap?.driver, lap?.start] as const,
    queryFn: async () => {
      const samples = await getLocations(
        sessionKey!,
        new Date(lap!.start),
        new Date(lap!.end),
        lap!.driver,
      )
      return groupByDriver(samples).get(lap!.driver) ?? []
    },
    enabled: sessionKey !== undefined && lap !== undefined,
    staleTime: Infinity,
  })
}
