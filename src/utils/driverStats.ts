import type { DriverRaceResult } from '@/api/jolpica'

export interface CareerStats {
  races: number
  wins: number
  podiums: number
  poles: number
  fastestLaps: number
  points: number
  dnfs: number
  bestFinish: number | null
}

export interface SeasonStats extends CareerStats {
  season: number
  teams: string
}

const PODIUM = new Set(['1', '2', '3'])

function emptyStats(): CareerStats {
  return {
    races: 0,
    wins: 0,
    podiums: 0,
    poles: 0,
    fastestLaps: 0,
    points: 0,
    dnfs: 0,
    bestFinish: null,
  }
}

function addRace(stats: CareerStats, { result }: DriverRaceResult) {
  const finish = Number(result.positionText)

  stats.races += 1
  stats.points += Number(result.points)
  if (result.positionText === '1') stats.wins += 1
  if (PODIUM.has(result.positionText)) stats.podiums += 1
  if (result.grid === '1') stats.poles += 1
  if (result.FastestLap?.rank === '1') stats.fastestLaps += 1
  if (result.positionText === 'R') stats.dnfs += 1
  if (!Number.isNaN(finish) && (stats.bestFinish === null || finish < stats.bestFinish)) {
    stats.bestFinish = finish
  }
}

function sumSprintPoints(sprints: DriverRaceResult[]): number {
  return sprints.reduce((total, sprint) => total + Number(sprint.result.points), 0)
}

export function summarizeCareer(
  results: DriverRaceResult[],
  sprints: DriverRaceResult[] = [],
): CareerStats {
  const stats = emptyStats()
  results.forEach((race) => addRace(stats, race))
  stats.points += sumSprintPoints(sprints)
  return stats
}

export function summarizeBySeason(
  results: DriverRaceResult[],
  sprints: DriverRaceResult[] = [],
): SeasonStats[] {
  const bySeason = new Map<number, { stats: CareerStats; teams: Set<string> }>()

  for (const race of results) {
    const season = Number(race.season)
    if (!bySeason.has(season)) bySeason.set(season, { stats: emptyStats(), teams: new Set() })

    const entry = bySeason.get(season)!
    addRace(entry.stats, race)
    entry.teams.add(race.result.Constructor.name)
  }

  for (const sprint of sprints) {
    const entry = bySeason.get(Number(sprint.season))
    if (entry) entry.stats.points += Number(sprint.result.points)
  }

  return [...bySeason.entries()]
    .map(([season, { stats, teams }]) => ({ season, teams: [...teams].join(' / '), ...stats }))
    .sort((a, b) => b.season - a.season)
}

export function getAge(dateOfBirth: string, at: Date = new Date()): number {
  const birth = new Date(`${dateOfBirth}T00:00:00`)
  let age = at.getFullYear() - birth.getFullYear()
  const hadBirthday =
    at.getMonth() > birth.getMonth() ||
    (at.getMonth() === birth.getMonth() && at.getDate() >= birth.getDate())
  if (!hadBirthday) age -= 1
  return age
}
