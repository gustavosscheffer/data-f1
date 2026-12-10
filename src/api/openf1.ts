import { createHttpClient } from './http'

const BASE_URL = 'https://api.openf1.org/v1'

export const FIRST_OPENF1_SEASON = 2023

const http = createHttpClient({ minIntervalMs: 350 })

export const resetOpenF1Queue = http.reset

function get<T>(path: string, params: Record<string, string | number>): Promise<T> {
  const query = new URLSearchParams(
    Object.entries(params).map(([key, value]) => [key, String(value)]),
  )
  return http.fetchJson<T>(`${BASE_URL}/${path}?${query}`)
}

export interface Session {
  session_key: number
  session_name: string
  session_type: string
  date_start: string
  date_end: string
  meeting_key: number
  circuit_short_name: string
  country_name: string
  location: string
  year: number
  is_cancelled?: boolean
}

export interface SessionDriver {
  driver_number: number
  broadcast_name: string
  full_name: string
  first_name: string
  last_name: string
  name_acronym: string
  team_name: string
  team_colour: string | null
  headshot_url: string | null
}

export interface Lap {
  driver_number: number
  lap_number: number
  date_start: string | null
  lap_duration: number | null
  duration_sector_1: number | null
  duration_sector_2: number | null
  duration_sector_3: number | null
  is_pit_out_lap: boolean
  st_speed: number | null
}

export type TyreCompound = 'SOFT' | 'MEDIUM' | 'HARD' | 'INTERMEDIATE' | 'WET' | 'UNKNOWN'

export interface Stint {
  driver_number: number
  stint_number: number
  lap_start: number
  lap_end: number
  compound: TyreCompound | string
  tyre_age_at_start: number
}

export interface PitStop {
  driver_number: number
  lap_number: number
  date: string
  pit_duration: number | null
  lane_duration?: number | null
  stop_duration?: number | null
}

export interface LocationSample {
  driver_number: number
  date: string
  x: number
  y: number
  z: number
}

export interface WeatherSample {
  date: string
  air_temperature: number
  track_temperature: number
  humidity: number
  pressure: number
  rainfall: number
  wind_speed: number
  wind_direction: number
}

export interface RaceControlMessage {
  date: string
  lap_number: number | null
  category: 'Flag' | 'SafetyCar' | 'SessionStatus' | 'Drs' | 'Other' | string
  flag: string | null
  scope: string | null
  sector: number | null
  driver_number: number | null
  message: string
}

export async function getRaceSessions(year: number): Promise<Session[]> {
  const sessions = await get<Session[]>('sessions', { year, session_name: 'Race' })
  return sessions.filter((session) => !session.is_cancelled)
}

export function getSessionDrivers(sessionKey: number): Promise<SessionDriver[]> {
  return get('drivers', { session_key: sessionKey })
}

export function getLaps(sessionKey: number): Promise<Lap[]> {
  return get('laps', { session_key: sessionKey })
}

export function getStints(sessionKey: number): Promise<Stint[]> {
  return get('stints', { session_key: sessionKey })
}

export function getPitStops(sessionKey: number): Promise<PitStop[]> {
  return get('pit', { session_key: sessionKey })
}

export function getWeather(sessionKey: number): Promise<WeatherSample[]> {
  return get('weather', { session_key: sessionKey })
}

export function getRaceControl(sessionKey: number): Promise<RaceControlMessage[]> {
  return get('race_control', { session_key: sessionKey })
}

export function getLocations(
  sessionKey: number,
  from: Date,
  to: Date,
  driverNumber?: number,
): Promise<LocationSample[]> {
  const driver = driverNumber === undefined ? '' : `&driver_number=${driverNumber}`
  return http.fetchJson(
    `${BASE_URL}/location?session_key=${sessionKey}${driver}` +
      `&date>=${from.toISOString()}&date<${to.toISOString()}`,
  )
}
