import type { Driver, DriverRaceResult } from '@/api/jolpica'
import { summarizeCareer, type CareerStats } from './driverStats'

export interface RankedDriver {
  driver: Driver
  team: string
  points: number
}

export interface CompletedRound {
  round: number
  raceName: string
}

export interface SeasonComparisonStats extends CareerStats {
  averageFinish: number | null
}

function ofDriver(results: DriverRaceResult[], driverId: string) {
  return results.filter(({ result }) => result.Driver.driverId === driverId)
}

export function rankDrivers(
  results: DriverRaceResult[],
  sprints: DriverRaceResult[] = [],
): RankedDriver[] {
  const byId = new Map<string, RankedDriver>()

  for (const { result } of [...results, ...sprints]) {
    const entry = byId.get(result.Driver.driverId) ?? {
      driver: result.Driver,
      team: result.Constructor.name,
      points: 0,
    }
    entry.points += Number(result.points)
    entry.team = result.Constructor.name
    byId.set(result.Driver.driverId, entry)
  }

  return [...byId.values()].sort(
    (a, b) => b.points - a.points || a.driver.familyName.localeCompare(b.driver.familyName),
  )
}

export function getCompletedRounds(results: DriverRaceResult[]): CompletedRound[] {
  const rounds = new Map<number, string>()
  for (const { round, raceName } of results) rounds.set(Number(round), raceName)
  return [...rounds.entries()]
    .map(([round, raceName]) => ({ round, raceName }))
    .sort((a, b) => a.round - b.round)
}

export function getSeasonStats(
  results: DriverRaceResult[],
  sprints: DriverRaceResult[],
  driverId: string,
): SeasonComparisonStats {
  const own = ofDriver(results, driverId)
  const finishes = own
    .map(({ result }) => Number(result.positionText))
    .filter((position) => !Number.isNaN(position))

  return {
    ...summarizeCareer(own, ofDriver(sprints, driverId)),
    averageFinish: finishes.length
      ? Math.round((finishes.reduce((a, b) => a + b, 0) / finishes.length) * 10) / 10
      : null,
  }
}

export function getCumulativePoints(
  results: DriverRaceResult[],
  sprints: DriverRaceResult[],
  driverId: string,
  rounds: number[],
): number[] {
  const pointsByRound = new Map<number, number>()
  for (const { round, result } of [
    ...ofDriver(results, driverId),
    ...ofDriver(sprints, driverId),
  ]) {
    pointsByRound.set(
      Number(round),
      (pointsByRound.get(Number(round)) ?? 0) + Number(result.points),
    )
  }

  let total = 0
  return rounds.map((round) => (total += pointsByRound.get(round) ?? 0))
}

export function getHeadToHead(
  results: DriverRaceResult[],
  driverA: string,
  driverB: string,
): { a: number; b: number } {
  const positionsA = new Map(
    ofDriver(results, driverA).map(({ round, result }) => [round, Number(result.position)]),
  )
  const score = { a: 0, b: 0 }

  for (const { round, result } of ofDriver(results, driverB)) {
    const positionA = positionsA.get(round)
    if (positionA === undefined) continue
    if (positionA < Number(result.position)) score.a += 1
    else score.b += 1
  }

  return score
}
