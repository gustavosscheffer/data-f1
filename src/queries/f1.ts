import { keepPreviousData, queryOptions } from '@tanstack/vue-query'
import {
  getConstructorStandings,
  getDriver,
  getDriverResults,
  getDriverSprintResults,
  getDriverStandings,
  getQualifyingResults,
  getRaceResults,
  getSchedule,
  getSeasonResults,
  getSeasonSprintResults,
  getSeasons,
  type Driver,
  type DriverRaceResult,
} from '@/api/jolpica'
import { staleTimeFor } from './staleTime'

type Season = number | 'current'

export const f1Keys = {
  all: ['f1'] as const,
  seasons: () => [...f1Keys.all, 'seasons'] as const,
  schedule: (season: Season) => [...f1Keys.all, 'schedule', season] as const,
  driverStandings: (season: number | undefined) =>
    [...f1Keys.all, 'standings', 'drivers', season] as const,
  constructorStandings: (season: number | undefined) =>
    [...f1Keys.all, 'standings', 'constructors', season] as const,
  raceResults: (season: number, round: number) =>
    [...f1Keys.all, 'race', season, round, 'results'] as const,
  qualifying: (season: number, round: number) =>
    [...f1Keys.all, 'race', season, round, 'qualifying'] as const,
  driverProfile: (driverId: string) => [...f1Keys.all, 'driver', driverId] as const,
  seasonResults: (season: number | undefined) =>
    [...f1Keys.all, 'season', season, 'results'] as const,
  seasonSprints: (season: number | undefined) =>
    [...f1Keys.all, 'season', season, 'sprints'] as const,
}

export function seasonsQuery() {
  return queryOptions({ queryKey: f1Keys.seasons(), queryFn: getSeasons })
}

export function scheduleQuery(season: Season) {
  return queryOptions({
    queryKey: f1Keys.schedule(season),
    queryFn: () => getSchedule(season),
    ...staleTimeFor(season),
  })
}

export function driverStandingsQuery(season: number | undefined) {
  return queryOptions({
    queryKey: f1Keys.driverStandings(season),
    queryFn: () => getDriverStandings(season!),
    enabled: season !== undefined,
    ...staleTimeFor(season),
    placeholderData: keepPreviousData,
  })
}

export function constructorStandingsQuery(season: number | undefined) {
  return queryOptions({
    queryKey: f1Keys.constructorStandings(season),
    queryFn: () => getConstructorStandings(season!),
    enabled: season !== undefined,
    ...staleTimeFor(season),
    placeholderData: keepPreviousData,
  })
}

export function raceResultsQuery(season: number, round: number) {
  return queryOptions({
    queryKey: f1Keys.raceResults(season, round),
    queryFn: () => getRaceResults(season, round),
    ...staleTimeFor(season),
  })
}

export function qualifyingQuery(season: number, round: number) {
  return queryOptions({
    queryKey: f1Keys.qualifying(season, round),
    queryFn: () => getQualifyingResults(season, round),
    ...staleTimeFor(season),
  })
}

export interface DriverProfile {
  driver: Driver
  results: DriverRaceResult[]
  sprints: DriverRaceResult[]
}

async function getDriverProfile(driverId: string): Promise<DriverProfile | null> {
  const [driver, results, sprints] = await Promise.all([
    getDriver(driverId),
    getDriverResults(driverId),
    getDriverSprintResults(driverId),
  ])
  return driver ? { driver, results, sprints } : null
}

export function driverProfileQuery(driverId: string) {
  return queryOptions({
    queryKey: f1Keys.driverProfile(driverId),
    queryFn: () => getDriverProfile(driverId),
  })
}

export function seasonResultsQuery(season: number | undefined) {
  return queryOptions({
    queryKey: f1Keys.seasonResults(season),
    queryFn: () => getSeasonResults(season!),
    enabled: season !== undefined,
    ...staleTimeFor(season),
  })
}

export function seasonSprintsQuery(season: number | undefined) {
  return queryOptions({
    queryKey: f1Keys.seasonSprints(season),
    queryFn: () => getSeasonSprintResults(season!),
    enabled: season !== undefined,
    ...staleTimeFor(season),
  })
}
