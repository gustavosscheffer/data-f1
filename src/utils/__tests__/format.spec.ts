import { describe, expect, it } from 'vitest'
import { formatDateRange, padTwo } from '../format'

describe('formatDateRange', () => {
  it('omite o mês do início quando é o mesmo', () => {
    const text = formatDateRange(new Date(2026, 2, 6), new Date(2026, 2, 8))
    expect(text).toMatch(/^06 – 08 de mar/)
  })

  it('mostra os dois meses quando são diferentes', () => {
    const text = formatDateRange(new Date(2026, 4, 30), new Date(2026, 5, 1))
    expect(text).toMatch(/^30 de mai.* – 01 de jun/)
  })
})

describe('padTwo', () => {
  it('completa com zero à esquerda', () => {
    expect(padTwo(5)).toBe('05')
    expect(padTwo(12)).toBe('12')
  })
})
