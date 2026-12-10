import { describe, expect, it } from 'vitest'
import type { Lap, LocationSample } from '@/api/openf1'
import {
  chunkIndexFor,
  CHUNK_MS,
  formatElapsed,
  getBounds,
  getCurrentLap,
  getLeaderboardAt,
  getRaceWindow,
  groupByDriver,
  interpolate,
} from '../replay'

const T0 = Date.parse('2025-12-07T13:00:00Z')

function sample(driver: number, seconds: number, x: number, y: number): LocationSample {
  return { driver_number: driver, date: new Date(T0 + seconds * 1000).toISOString(), x, y, z: 0 }
}

function lap(driver: number, lapNumber: number, startSec: number, duration: number): Lap {
  return {
    driver_number: driver,
    lap_number: lapNumber,
    date_start: new Date(T0 + startSec * 1000).toISOString(),
    lap_duration: duration,
    duration_sector_1: null,
    duration_sector_2: null,
    duration_sector_3: null,
    is_pit_out_lap: false,
    st_speed: null,
  }
}

describe('groupByDriver', () => {
  it('agrupa por carro, ordena por tempo e ignora pontos (0, 0)', () => {
    const grouped = groupByDriver([
      sample(1, 2, 20, 20),
      sample(4, 0, 5, 5),
      sample(1, 0, 0, 0),
      sample(1, 1, 10, 10),
    ])
    expect(grouped.get(1)?.map((s) => s.x)).toEqual([10, 20])
    expect(grouped.get(4)).toHaveLength(1)
  })
})

describe('interpolate', () => {
  const samples = groupByDriver([
    sample(1, 0, 0, 0.5),
    sample(1, 1, 100, 50),
    sample(1, 2, 200, 0),
  ]).get(1)!

  it('interpola entre as amostras vizinhas', () => {
    expect(interpolate(samples, T0 + 1500)).toEqual({ x: 150, y: 25 })
  })

  it('devolve null fora do intervalo ou em buracos longos', () => {
    expect(interpolate(samples, T0 - 1)).toBeNull()
    expect(interpolate(samples, T0 + 2001)).toBeNull()
    const gap = groupByDriver([sample(1, 0, 1, 1), sample(1, 60, 2, 2)]).get(1)!
    expect(interpolate(gap, T0 + 30_000)).toBeNull()
  })
})

describe('blocos e limites', () => {
  it('calcula o bloco de 60 s de um instante', () => {
    expect(chunkIndexFor(T0, T0)).toBe(0)
    expect(chunkIndexFor(T0 + CHUNK_MS - 1, T0)).toBe(0)
    expect(chunkIndexFor(T0 + CHUNK_MS, T0)).toBe(1)
    expect(chunkIndexFor(T0 - 5, T0)).toBe(0)
  })

  it('calcula o retângulo com margem', () => {
    expect(
      getBounds(
        [
          { x: 0, y: 0 },
          { x: 100, y: 50 },
        ],
        0.1,
      ),
    ).toEqual({
      minX: -10,
      minY: -10,
      width: 120,
      height: 70,
    })
  })
})

describe('classificação ao longo do tempo', () => {
  const laps = [lap(1, 1, 0, 90), lap(4, 1, 0.5, 90), lap(1, 2, 90, 92), lap(4, 2, 90.5, 90)]

  it('ordena por voltas completas e depois por quem cruzou antes', () => {
    const order = (t: number) => getLeaderboardAt(laps, T0 + t * 1000).map((e) => e.driverNumber)
    expect(order(10)).toEqual([1, 4])
    expect(order(90.2)).toEqual([1, 4])
    expect(order(181)).toEqual([4, 1])
  })

  it('mostra a volta que o líder está fazendo', () => {
    expect(getCurrentLap(laps, T0 + 10_000, 2)).toBe(1)
    expect(getCurrentLap(laps, T0 + 100_000, 2)).toBe(2)
    expect(getCurrentLap(laps, T0 + 999_000, 2)).toBe(2)
  })

  it('calcula início e fim da corrida', () => {
    expect(getRaceWindow(laps)).toEqual({ start: T0, end: T0 + 182_000 })
    expect(getRaceWindow([])).toBeNull()
  })
})

describe('formatElapsed', () => {
  it('formata o tempo decorrido', () => {
    expect(formatElapsed(125_000)).toBe('2:05')
    expect(formatElapsed(3_725_000)).toBe('1:02:05')
  })
})
