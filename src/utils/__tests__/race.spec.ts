import { describe, expect, it } from 'vitest'
import type { Race } from '@/api/jolpica'
import {
  findNextRace,
  getRaceSessions,
  getRaceStatus,
  isRaceFinished,
  isSprintWeekend,
} from '../race'

function makeRace(overrides: Partial<Race> = {}): Race {
  return {
    season: '2026',
    round: '1',
    url: '',
    raceName: 'Australian Grand Prix',
    Circuit: {
      circuitId: 'albert_park',
      url: '',
      circuitName: 'Albert Park Grand Prix Circuit',
      Location: { lat: '0', long: '0', locality: 'Melbourne', country: 'Australia' },
    },
    date: '2026-03-08',
    time: '04:00:00Z',
    FirstPractice: { date: '2026-03-06', time: '01:30:00Z' },
    Qualifying: { date: '2026-03-07', time: '05:00:00Z' },
    ...overrides,
  }
}

describe('getRaceSessions', () => {
  it('ordena as sessões e termina na corrida', () => {
    const race = makeRace({
      Sprint: { date: '2026-03-07', time: '01:00:00Z' },
    })

    expect(getRaceSessions(race).map((s) => s.label)).toEqual([
      'Treino Livre 1',
      'Sprint',
      'Classificação',
      'Corrida',
    ])
  })

  it('assume meia-noite UTC quando não há horário', () => {
    const race = makeRace({ time: undefined, FirstPractice: undefined, Qualifying: undefined })

    expect(getRaceSessions(race)[0]?.start.toISOString()).toBe('2026-03-08T00:00:00.000Z')
  })
})

describe('isRaceFinished', () => {
  const race = makeRace()

  it('considera a corrida em andamento nas 2h após a largada', () => {
    expect(isRaceFinished(race, new Date('2026-03-08T05:59:00Z'))).toBe(false)
  })

  it('considera a corrida concluída depois de 2h', () => {
    expect(isRaceFinished(race, new Date('2026-03-08T06:00:00Z'))).toBe(true)
  })
})

describe('findNextRace e getRaceStatus', () => {
  const r1 = makeRace({ round: '1', date: '2026-03-08' })
  const r2 = makeRace({ round: '2', date: '2026-03-15' })
  const r3 = makeRace({ round: '3', date: '2026-03-29' })
  const races = [r1, r2, r3]
  const now = new Date('2026-03-10T00:00:00Z')

  it('encontra a primeira corrida não concluída', () => {
    expect(findNextRace(races, now)).toBe(r2)
  })

  it('retorna undefined quando a temporada acabou', () => {
    expect(findNextRace(races, new Date('2026-12-31T00:00:00Z'))).toBeUndefined()
  })

  it('classifica cada corrida', () => {
    const next = findNextRace(races, now)
    expect(races.map((race) => getRaceStatus(race, next, now))).toEqual([
      'finished',
      'next',
      'upcoming',
    ])
  })
})

describe('isSprintWeekend', () => {
  it('identifica fim de semana com sprint', () => {
    expect(isSprintWeekend(makeRace())).toBe(false)
    expect(isSprintWeekend(makeRace({ Sprint: { date: '2026-03-07' } }))).toBe(true)
  })
})
