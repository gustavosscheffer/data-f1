import { describe, expect, it } from 'vitest'
import { makeResult } from '@/test/fixtures'
import {
  formatGap,
  formatResultTime,
  getPositionsGained,
  lapTimeToMs,
  translateStatus,
} from '../result'

describe('formatResultTime', () => {
  it('mostra o tempo total do vencedor e a diferença dos demais', () => {
    expect(formatResultTime(makeResult(1, { Time: { time: '1:27:36.635' } }), 58)).toBe(
      '1:27:36.635',
    )
    expect(formatResultTime(makeResult(2, { Time: { time: '+1.672' } }), 58)).toBe('+1.672')
  })

  it('calcula as voltas de atraso de quem tomou volta', () => {
    expect(formatResultTime(makeResult(14, { status: 'Lapped', laps: '57' }), 58)).toBe('+1 volta')
    expect(formatResultTime(makeResult(15, { status: 'Lapped', laps: '55' }), 58)).toBe('+3 voltas')
  })

  it('entende o formato antigo "+N Laps"', () => {
    expect(formatResultTime(makeResult(10, { status: '+2 Laps' }), 70)).toBe('+2 voltas')
  })

  it('traduz o motivo do abandono', () => {
    expect(formatResultTime(makeResult(20, { status: 'Engine', positionText: 'R' }), 58)).toBe(
      'Motor',
    )
  })
})

describe('getPositionsGained', () => {
  it('calcula posições ganhas e perdidas', () => {
    expect(getPositionsGained(makeResult(1, { grid: '4' }))).toBe(3)
    expect(getPositionsGained(makeResult(5, { grid: '2' }))).toBe(-3)
  })

  it('ignora largada do pit lane e quem não terminou', () => {
    expect(getPositionsGained(makeResult(3, { grid: '0' }))).toBeNull()
    expect(getPositionsGained(makeResult(18, { grid: '2', status: 'Retired' }))).toBeNull()
  })
})

describe('tempos de volta', () => {
  it('converte para milissegundos', () => {
    expect(lapTimeToMs('1:27.335')).toBe(87_335)
    expect(lapTimeToMs('58.123')).toBe(58_123)
  })

  it('formata a diferença', () => {
    expect(formatGap(1234)).toBe('+1.234')
  })
})

describe('translateStatus', () => {
  it('mantém o original quando não há tradução', () => {
    expect(translateStatus('Fuel system')).toBe('Fuel system')
  })
})
