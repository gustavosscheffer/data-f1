import { describe, expect, it } from 'vitest'
import { makeDriverRace } from '@/test/fixtures'
import { getAge, summarizeBySeason, summarizeCareer } from '../driverStats'

const results = [
  makeDriverRace(2025, 1, {
    position: '1',
    positionText: '1',
    grid: '1',
    points: '25',
    FastestLap: { rank: '1', lap: '30', Time: { time: '1:20.000' } },
  }),
  makeDriverRace(2025, 2, { position: '3', positionText: '3', grid: '5', points: '15' }),
  makeDriverRace(2025, 3, {
    position: '18',
    positionText: 'R',
    grid: '2',
    points: '0',
    status: 'Engine',
  }),
  makeDriverRace(2026, 1, {
    position: '2',
    positionText: '2',
    grid: '1',
    points: '18',
    Constructor: { constructorId: 'ferrari', url: '', name: 'Ferrari', nationality: 'Italian' },
  }),
]
const sprints = [makeDriverRace(2026, 1, { position: '1', positionText: '1', points: '8' })]

describe('summarizeCareer', () => {
  it('soma as estatísticas da carreira', () => {
    expect(summarizeCareer(results, sprints)).toEqual({
      races: 4,
      wins: 1,
      podiums: 3,
      poles: 2,
      fastestLaps: 1,
      points: 25 + 15 + 18 + 8,
      dnfs: 1,
      bestFinish: 1,
    })
  })

  it('não conta a sprint como corrida nem vitória', () => {
    const career = summarizeCareer([], sprints)
    expect(career.races).toBe(0)
    expect(career.wins).toBe(0)
    expect(career.points).toBe(8)
  })
})

describe('summarizeBySeason', () => {
  it('agrupa por temporada, da mais recente para a mais antiga', () => {
    const seasons = summarizeBySeason(results, sprints)

    expect(seasons.map((s) => s.season)).toEqual([2026, 2025])
    expect(seasons[0]).toMatchObject({ teams: 'Ferrari', races: 1, points: 26, bestFinish: 2 })
    expect(seasons[1]).toMatchObject({ teams: 'Mercedes', races: 3, wins: 1, dnfs: 1 })
  })
})

describe('getAge', () => {
  it('considera se já fez aniversário no ano', () => {
    expect(getAge('1985-01-07', new Date(2026, 0, 6))).toBe(40)
    expect(getAge('1985-01-07', new Date(2026, 0, 7))).toBe(41)
  })
})
