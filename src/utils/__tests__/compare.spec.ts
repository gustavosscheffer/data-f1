import { describe, expect, it } from 'vitest'
import { makeDriver, makeDriverRace } from '@/test/fixtures'
import {
  getCompletedRounds,
  getCumulativePoints,
  getHeadToHead,
  getSeasonStats,
  rankDrivers,
} from '../compare'

const ham = makeDriver('hamilton')
const rus = makeDriver('russell')

function race(round: number, driver: typeof ham, position: number, points: number, extra = {}) {
  return makeDriverRace(2026, round, {
    Driver: driver,
    position: String(position),
    positionText: String(position),
    points: String(points),
    ...extra,
  })
}

const results = [
  race(1, ham, 1, 25),
  race(1, rus, 2, 18),
  race(2, ham, 5, 10),
  race(2, rus, 3, 15),
  race(3, rus, 1, 25),
  race(4, ham, 18, 0, { positionText: 'R', status: 'Engine' }),
  race(4, rus, 4, 12),
]
const sprints = [race(2, ham, 1, 8)]

describe('rankDrivers', () => {
  it('ordena pelos pontos somando as sprints', () => {
    expect(rankDrivers(results, sprints).map((r) => [r.driver.driverId, r.points])).toEqual([
      ['russell', 70],
      ['hamilton', 43],
    ])
  })
})

describe('getCompletedRounds', () => {
  it('lista as etapas com resultado, em ordem e sem repetir', () => {
    expect(getCompletedRounds(results).map((r) => r.round)).toEqual([1, 2, 3, 4])
  })
})

describe('getCumulativePoints', () => {
  it('acumula corrida + sprint e repete o total quando o piloto não correu', () => {
    expect(getCumulativePoints(results, sprints, 'hamilton', [1, 2, 3, 4])).toEqual([
      25, 43, 43, 43,
    ])
  })
})

describe('getHeadToHead', () => {
  it('conta só as corridas que os dois disputaram', () => {
    expect(getHeadToHead(results, 'hamilton', 'russell')).toEqual({ a: 1, b: 2 })
  })
})

describe('getSeasonStats', () => {
  it('calcula a posição média só com as corridas terminadas', () => {
    const stats = getSeasonStats(results, sprints, 'hamilton')
    expect(stats.races).toBe(3)
    expect(stats.dnfs).toBe(1)
    expect(stats.averageFinish).toBe(3)
  })
})
