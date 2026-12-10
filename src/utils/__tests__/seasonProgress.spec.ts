import { describe, expect, it } from 'vitest'
import { makeRace } from '@/test/fixtures'
import { findLastFinishedRace, getSeasonProgress } from '../race'

const races = [
  makeRace('1', '2026-03-08'),
  makeRace('2', '2026-03-22'),
  makeRace('3', '2026-04-05'),
  makeRace('4', '2026-04-19'),
]

describe('findLastFinishedRace', () => {
  it('devolve a última corrida já terminada', () => {
    expect(findLastFinishedRace(races, new Date('2026-03-30'))?.round).toBe('2')
  })

  it('devolve undefined antes da primeira corrida', () => {
    expect(findLastFinishedRace(races, new Date('2026-01-01'))).toBeUndefined()
  })
})

describe('getSeasonProgress', () => {
  it('conta as etapas concluídas', () => {
    expect(getSeasonProgress(races, new Date('2026-03-30'))).toEqual({
      finished: 2,
      total: 4,
      percent: 50,
    })
  })

  it('não divide por zero sem calendário', () => {
    expect(getSeasonProgress([])).toEqual({ finished: 0, total: 0, percent: 0 })
  })
})
