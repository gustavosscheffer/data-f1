import type { Race, SessionTime } from '@/api/jolpica'

const RACE_DURATION_MS = 2 * 60 * 60 * 1000

type SessionField =
  | 'FirstPractice'
  | 'SecondPractice'
  | 'ThirdPractice'
  | 'SprintQualifying'
  | 'Sprint'
  | 'Qualifying'

const SESSION_LABELS: Record<SessionField, string> = {
  FirstPractice: 'Treino Livre 1',
  SecondPractice: 'Treino Livre 2',
  ThirdPractice: 'Treino Livre 3',
  SprintQualifying: 'Classificação Sprint',
  Sprint: 'Sprint',
  Qualifying: 'Classificação',
}

export interface RaceSession {
  label: string
  start: Date
}

export type RaceStatus = 'finished' | 'next' | 'upcoming'

export function toDate({ date, time }: SessionTime): Date {
  return new Date(`${date}T${time ?? '00:00:00Z'}`)
}

export function getRaceStart(race: Race): Date {
  return toDate(race)
}

export function getWeekendStart(race: Race): Date {
  return getRaceSessions(race)[0]?.start ?? getRaceStart(race)
}

export function getRaceSessions(race: Race): RaceSession[] {
  const sessions = (Object.keys(SESSION_LABELS) as SessionField[])
    .filter((field) => race[field] !== undefined)
    .map((field) => ({ label: SESSION_LABELS[field], start: toDate(race[field]!) }))

  sessions.push({ label: 'Corrida', start: getRaceStart(race) })

  return sessions.sort((a, b) => a.start.getTime() - b.start.getTime())
}

export function isSprintWeekend(race: Race): boolean {
  return race.Sprint !== undefined
}

export function isRaceFinished(race: Race, now: Date = new Date()): boolean {
  return now.getTime() >= getRaceStart(race).getTime() + RACE_DURATION_MS
}

export function findNextRace(races: Race[], now: Date = new Date()): Race | undefined {
  return races.find((race) => !isRaceFinished(race, now))
}

export function getRaceStatus(
  race: Race,
  nextRace: Race | undefined,
  now = new Date(),
): RaceStatus {
  if (isRaceFinished(race, now)) return 'finished'
  if (race === nextRace) return 'next'
  return 'upcoming'
}

export function findLastFinishedRace(races: Race[], now: Date = new Date()): Race | undefined {
  let last: Race | undefined
  for (const race of races) {
    if (isRaceFinished(race, now)) last = race
  }
  return last
}

export function getSeasonProgress(races: Race[], now: Date = new Date()) {
  const finished = races.filter((race) => isRaceFinished(race, now)).length
  const total = races.length
  return { finished, total, percent: total ? Math.round((finished / total) * 100) : 0 }
}
