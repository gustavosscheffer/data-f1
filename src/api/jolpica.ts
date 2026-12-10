import { createHttpClient } from './http'

const BASE_URL = 'https://api.jolpi.ca/ergast/f1'

const http = createHttpClient({ minIntervalMs: 250 })
const fetchJson = http.fetchJson

export const resetJolpicaQueue = http.reset

export interface SessionTime {
  date: string
  time?: string
}

export interface Location {
  lat: string
  long: string
  locality: string
  country: string
}

export interface Circuit {
  circuitId: string
  url: string
  circuitName: string
  Location: Location
}

export interface Race extends SessionTime {
  season: string
  round: string
  url: string
  raceName: string
  Circuit: Circuit
  FirstPractice?: SessionTime
  SecondPractice?: SessionTime
  ThirdPractice?: SessionTime
  SprintQualifying?: SessionTime
  Sprint?: SessionTime
  Qualifying?: SessionTime
}

interface MRDataResponse<T> {
  MRData: T & {
    series: string
    url: string
    limit: string
    offset: string
    total: string
  }
}

export interface Driver {
  driverId: string
  permanentNumber?: string
  code?: string
  url: string
  givenName: string
  familyName: string
  dateOfBirth: string
  nationality: string
}

export interface Constructor {
  constructorId: string
  url: string
  name: string
  nationality: string
}

interface StandingBase {
  position?: string
  positionText: string
  points: string
  wins: string
}

export interface DriverStanding extends StandingBase {
  Driver: Driver
  Constructors: Constructor[]
}

export interface ConstructorStanding extends StandingBase {
  Constructor: Constructor
}

export interface RaceResult {
  number: string
  position: string
  positionText: string
  points: string
  Driver: Driver
  Constructor: Constructor
  grid: string
  laps: string
  status: string
  Time?: { millis?: string; time: string }
  FastestLap?: {
    rank?: string
    lap: string
    Time: { time: string }
  }
}

export interface QualifyingResult {
  number: string
  position: string
  Driver: Driver
  Constructor: Constructor
  Q1?: string
  Q2?: string
  Q3?: string
}

type RaceTableResponse<T> = MRDataResponse<{
  RaceTable: { season: string; round: string; Races: (Race & T)[] }
}>

export interface DriverRaceResult {
  season: string
  round: string
  raceName: string
  date: string
  Circuit: Circuit
  result: RaceResult
}

type DriverTableResponse = MRDataResponse<{ DriverTable: { Drivers: Driver[] } }>

const PAGE_SIZE = 100

type SeasonsResponse = MRDataResponse<{
  SeasonTable: { Seasons: { season: string; url: string }[] }
}>

type StandingsResponse<T> = MRDataResponse<{
  StandingsTable: {
    season: string
    StandingsLists: ({ season: string; round: string } & T)[]
  }
}>

type ScheduleResponse = MRDataResponse<{
  RaceTable: { season: string; Races: Race[] }
}>

export async function getSchedule(season: number | 'current' = 'current'): Promise<Race[]> {
  const data = await fetchJson<ScheduleResponse>(`${BASE_URL}/${season}.json`)
  return data.MRData.RaceTable.Races
}

export async function getSeasons(): Promise<number[]> {
  const data = await fetchJson<SeasonsResponse>(`${BASE_URL}/seasons.json?limit=100`)
  return data.MRData.SeasonTable.Seasons.map(({ season }) => Number(season)).reverse()
}

export async function getDriverStandings(season: number | 'current'): Promise<DriverStanding[]> {
  const data = await fetchJson<StandingsResponse<{ DriverStandings: DriverStanding[] }>>(
    `${BASE_URL}/${season}/driverStandings.json?limit=100`,
  )
  return data.MRData.StandingsTable.StandingsLists[0]?.DriverStandings ?? []
}

export async function getConstructorStandings(
  season: number | 'current',
): Promise<ConstructorStanding[]> {
  const data = await fetchJson<StandingsResponse<{ ConstructorStandings: ConstructorStanding[] }>>(
    `${BASE_URL}/${season}/constructorStandings.json?limit=100`,
  )
  return data.MRData.StandingsTable.StandingsLists[0]?.ConstructorStandings ?? []
}

export async function getRaceResults(season: number, round: number): Promise<RaceResult[]> {
  const data = await fetchJson<RaceTableResponse<{ Results: RaceResult[] }>>(
    `${BASE_URL}/${season}/${round}/results.json?limit=100`,
  )
  return data.MRData.RaceTable.Races[0]?.Results ?? []
}

export async function getQualifyingResults(
  season: number,
  round: number,
): Promise<QualifyingResult[]> {
  const data = await fetchJson<RaceTableResponse<{ QualifyingResults: QualifyingResult[] }>>(
    `${BASE_URL}/${season}/${round}/qualifying.json?limit=100`,
  )
  return data.MRData.RaceTable.Races[0]?.QualifyingResults ?? []
}

async function fetchAllPages<R extends MRDataResponse<object>, T>(
  path: string,
  extract: (response: R) => T[],
): Promise<T[]> {
  const items: T[] = []
  let total = Infinity

  for (let offset = 0; offset < total; offset += PAGE_SIZE) {
    const page = await fetchJson<R>(`${BASE_URL}/${path}?limit=${PAGE_SIZE}&offset=${offset}`)
    total = Number(page.MRData.total)
    items.push(...extract(page))
  }

  return items
}

export async function getDriver(driverId: string): Promise<Driver | undefined> {
  const data = await fetchJson<DriverTableResponse>(`${BASE_URL}/drivers/${driverId}.json`)
  return data.MRData.DriverTable.Drivers[0]
}

type DriverResultsResponse = RaceTableResponse<{
  Results?: RaceResult[]
  SprintResults?: RaceResult[]
}>

function toDriverRaceResults(
  response: DriverResultsResponse,
  key: 'Results' | 'SprintResults',
): DriverRaceResult[] {
  return response.MRData.RaceTable.Races.flatMap(
    ({ season, round, raceName, date, Circuit, ...race }) =>
      (race[key] ?? []).map((result) => ({ season, round, raceName, date, Circuit, result })),
  )
}

export function getDriverResults(driverId: string): Promise<DriverRaceResult[]> {
  return fetchAllPages<DriverResultsResponse, DriverRaceResult>(
    `drivers/${driverId}/results.json`,
    (page) => toDriverRaceResults(page, 'Results'),
  )
}

export function getDriverSprintResults(driverId: string): Promise<DriverRaceResult[]> {
  return fetchAllPages<DriverResultsResponse, DriverRaceResult>(
    `drivers/${driverId}/sprint.json`,
    (page) => toDriverRaceResults(page, 'SprintResults'),
  )
}

export function getSeasonResults(season: number): Promise<DriverRaceResult[]> {
  return fetchAllPages<DriverResultsResponse, DriverRaceResult>(`${season}/results.json`, (page) =>
    toDriverRaceResults(page, 'Results'),
  )
}

export function getSeasonSprintResults(season: number): Promise<DriverRaceResult[]> {
  return fetchAllPages<DriverResultsResponse, DriverRaceResult>(`${season}/sprint.json`, (page) =>
    toDriverRaceResults(page, 'SprintResults'),
  )
}
