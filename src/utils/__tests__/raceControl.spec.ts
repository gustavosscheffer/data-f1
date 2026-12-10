import { describe, expect, it } from 'vitest'
import type { RaceControlMessage, WeatherSample } from '@/api/openf1'
import { classifyMessage, getTrackStatus, getWeatherAt } from '../raceControl'

function msg(time: string, overrides: Partial<RaceControlMessage>): RaceControlMessage {
  return {
    date: `2024-11-03T${time}+00:00`,
    lap_number: 1,
    category: 'Other',
    flag: null,
    scope: null,
    sector: null,
    driver_number: null,
    message: '',
    ...overrides,
  }
}

const at = (time: string) => Date.parse(`2024-11-03T${time}+00:00`)

const brazil2024 = [
  msg('15:49:58', { category: 'Flag', flag: 'GREEN', scope: 'Track', message: 'GREEN LIGHT' }),
  msg('16:20:00', {
    category: 'Flag',
    flag: 'YELLOW',
    scope: 'Sector',
    sector: 4,
    message: 'YELLOW IN TRACK SECTOR 4',
  }),
  msg('16:28:21', { category: 'SafetyCar', message: 'VIRTUAL SAFETY CAR DEPLOYED' }),
  msg('16:29:50', { category: 'SafetyCar', message: 'VIRTUAL SAFETY CAR ENDING' }),
  msg('16:30:04', { category: 'Flag', flag: 'CLEAR', scope: 'Track', message: 'TRACK CLEAR' }),
  msg('16:32:53', { category: 'SafetyCar', message: 'SAFETY CAR DEPLOYED' }),
  msg('16:37:22', { category: 'Flag', flag: 'RED', scope: 'Track', message: 'RED FLAG' }),
  msg('17:01:15', { category: 'Flag', flag: 'CLEAR', scope: 'Track', message: 'TRACK CLEAR' }),
  msg('17:56:52', {
    category: 'Flag',
    flag: 'CHEQUERED',
    scope: 'Track',
    message: 'CHEQUERED FLAG',
  }),
]

describe('getTrackStatus', () => {
  it.each([
    ['15:00:00', 'unknown'],
    ['16:00:00', 'green'],
    ['16:21:00', 'green'],
    ['16:29:00', 'vsc'],
    ['16:30:00', 'vsc'],
    ['16:31:00', 'green'],
    ['16:35:00', 'sc'],
    ['16:40:00', 'red'],
    ['17:10:00', 'green'],
    ['18:00:00', 'chequered'],
  ])('às %s está %s', (time, expected) => {
    expect(getTrackStatus(brazil2024, at(time))).toBe(expected)
  })
})

describe('getWeatherAt', () => {
  const sample = (time: string, air: number): WeatherSample => ({
    date: `2024-11-03T${time}+00:00`,
    air_temperature: air,
    track_temperature: 30,
    humidity: 60,
    pressure: 1010,
    rainfall: 0,
    wind_speed: 2,
    wind_direction: 90,
  })
  const samples = [sample('16:00:00', 25), sample('16:01:00', 26), sample('16:02:00', 27)]

  it('usa a última medição até o instante', () => {
    expect(getWeatherAt(samples, at('16:01:30'))?.air_temperature).toBe(26)
  })

  it('antes da primeira medição, usa a primeira', () => {
    expect(getWeatherAt(samples, at('15:00:00'))?.air_temperature).toBe(25)
  })

  it('sem medições, devolve undefined', () => {
    expect(getWeatherAt([], at('16:00:00'))).toBeUndefined()
  })
})

describe('classifyMessage', () => {
  it('diferencia bandeiras de um setor das da pista toda', () => {
    const sector = (flag: string) =>
      msg('16:00:00', { category: 'Flag', flag, scope: 'Sector', sector: 14 })
    expect(classifyMessage(sector('CLEAR')).label).toBe('Setor 14 livre')
    expect(classifyMessage(sector('DOUBLE YELLOW')).label).toBe('Amarela dupla · setor 14')
    expect(classifyMessage(brazil2024[4]!).label).toBe('Pista livre')
  })

  it('traduz bandeiras, safety car e punições', () => {
    expect(classifyMessage(brazil2024[6]!)).toEqual({ label: 'Vermelha', tone: 'red' })
    expect(classifyMessage(brazil2024[2]!)).toEqual({ label: 'VSC', tone: 'amber' })
    expect(
      classifyMessage(
        msg('16:00:00', { message: 'FIA STEWARDS: 5 SECOND TIME PENALTY FOR CAR 30' }),
      ),
    ).toEqual({ label: 'Punição', tone: 'red' })
    expect(
      classifyMessage(msg('16:00:00', { message: 'CAR 23 (ALB) TIME 1:30.047 DELETED' })).label,
    ).toBe('Volta anulada')
  })
})
