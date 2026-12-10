import { describe, expect, it } from 'vitest'
import type { Lap, PitStop, Session } from '@/api/openf1'
import {
  compoundStyle,
  findSessionForRace,
  formatLapTime,
  getFinishingOrder,
  getLapTimes,
  getPositionsByLap,
  pitStopDuration,
} from '../analysis'

const START = Date.parse('2025-12-07T13:00:00Z')

function lap(
  driver: number,
  lapNumber: number,
  startOffset: number,
  duration: number | null,
  extra: Partial<Lap> = {},
): Lap {
  return {
    driver_number: driver,
    lap_number: lapNumber,
    date_start: new Date(START + startOffset * 1000).toISOString(),
    lap_duration: duration,
    duration_sector_1: null,
    duration_sector_2: null,
    duration_sector_3: null,
    is_pit_out_lap: false,
    st_speed: null,
    ...extra,
  }
}

const laps: Lap[] = [
  lap(1, 1, 0, 90),
  lap(4, 1, 0.5, 90),
  lap(81, 1, 1, 91),
  lap(1, 2, 90, 92),
  lap(4, 2, 90.5, 90),
]

describe('getPositionsByLap', () => {
  it('ordena pela hora em que cada piloto cruzou a linha', () => {
    const positions = getPositionsByLap(laps)
    expect(positions.get(1)).toEqual([1, 2])
    expect(positions.get(4)).toEqual([2, 1])
    expect(positions.get(81)).toEqual([3, null])
  })
})

describe('getFinishingOrder', () => {
  it('quem completou mais voltas vem antes, depois a posição', () => {
    expect(getFinishingOrder(laps)).toEqual([4, 1, 81])
  })
})

describe('getLapTimes', () => {
  const pits: PitStop[] = [{ driver_number: 1, lap_number: 2, date: '', pit_duration: 22 }]

  it('esconde a 1ª volta e as voltas de box quando pedido', () => {
    const withOut = [...laps, lap(1, 3, 182, 95, { is_pit_out_lap: true })]
    expect(getLapTimes(withOut, pits, 1, 3, { hidePitLaps: true, hideFirstLap: true })).toEqual([
      null,
      null,
      null,
    ])
    expect(getLapTimes(withOut, pits, 1, 3, { hidePitLaps: false, hideFirstLap: false })).toEqual([
      90, 92, 95,
    ])
  })
})

describe('findSessionForRace', () => {
  it('casa a corrida pela data da largada (UTC)', () => {
    const sessions = [
      { session_key: 1, date_start: '2025-11-30T16:00:00+00:00' },
      { session_key: 2, date_start: '2025-12-07T13:00:00+00:00' },
    ] as Session[]
    expect(findSessionForRace(sessions, '2025-12-07')?.session_key).toBe(2)
    expect(findSessionForRace(sessions, '2025-12-14')).toBeUndefined()
  })
})

describe('formatação', () => {
  it('formata tempo de volta', () => {
    expect(formatLapTime(87.335)).toBe('1:27.335')
    expect(formatLapTime(65.5)).toBe('1:05.500')
    expect(formatLapTime(58.1)).toBe('58.100')
  })

  it('prefere o tempo parado ao tempo no pit lane', () => {
    expect(
      pitStopDuration({
        driver_number: 1,
        lap_number: 1,
        date: '',
        pit_duration: 22,
        stop_duration: 2.4,
      }),
    ).toEqual({ seconds: 2.4, kind: 'parado' })
    expect(
      pitStopDuration({ driver_number: 1, lap_number: 1, date: '', pit_duration: 21.6 }),
    ).toEqual({ seconds: 21.6, kind: 'pit lane' })
    expect(
      pitStopDuration({ driver_number: 1, lap_number: 1, date: '', pit_duration: null }),
    ).toBeNull()
  })

  it('tem estilo para compostos desconhecidos', () => {
    expect(compoundStyle('SOFT').label).toBe('Macio')
    expect(compoundStyle('TEST').label).toBe('TEST')
  })
})
