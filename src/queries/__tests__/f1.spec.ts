import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getDriver, getDriverResults, getDriverSprintResults, getSchedule } from '@/api/jolpica'
import { createTestQueryClient } from '@/test/mount'
import { makeDriver, makeDriverRace, makeRace } from '@/test/fixtures'
import { driverProfileQuery, f1Keys, scheduleQuery } from '../f1'

vi.mock('@/api/jolpica', () => ({
  getSchedule: vi.fn<typeof getSchedule>(),
  getDriver: vi.fn<typeof getDriver>(),
  getDriverResults: vi.fn<typeof getDriverResults>(),
  getDriverSprintResults: vi.fn<typeof getDriverSprintResults>(),
}))

describe('queries de F1', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(getSchedule).mockResolvedValue([makeRace('1', '2020-03-08')])
    vi.mocked(getDriver).mockImplementation(async (id) => makeDriver(id))
    vi.mocked(getDriverResults).mockResolvedValue([makeDriverRace(2026, 1)])
    vi.mocked(getDriverSprintResults).mockResolvedValue([])
  })

  afterEach(() => vi.useRealTimers())

  it('a mesma chave reaproveita o cache em vez de buscar de novo', async () => {
    const client = createTestQueryClient()

    await client.fetchQuery(scheduleQuery(2020))
    await client.fetchQuery(scheduleQuery(2020))

    expect(getSchedule).toHaveBeenCalledOnce()
  })

  it('não duplica requisições simultâneas da mesma chave', async () => {
    const client = createTestQueryClient()

    await Promise.all([
      client.fetchQuery(driverProfileQuery('hamilton')),
      client.fetchQuery(driverProfileQuery('hamilton')),
    ])

    expect(getDriver).toHaveBeenCalledOnce()
  })

  it('temporadas passadas nunca ficam velhas; a atual expira', () => {
    const currentYear = new Date().getFullYear()

    expect(scheduleQuery(currentYear - 1).staleTime).toBe(Infinity)
    expect(scheduleQuery(currentYear)).not.toHaveProperty('staleTime')
    expect(scheduleQuery('current')).not.toHaveProperty('staleTime')
  })

  it('perfil é null quando o piloto não existe', async () => {
    vi.mocked(getDriver).mockResolvedValue(undefined)
    const client = createTestQueryClient()

    expect(await client.fetchQuery(driverProfileQuery('ninguem'))).toBeNull()
  })

  it('as chaves identificam cada dado de forma única', () => {
    expect(f1Keys.raceResults(2026, 5)).toEqual(['f1', 'race', 2026, 5, 'results'])
    expect(f1Keys.raceResults(2026, 5)).not.toEqual(f1Keys.qualifying(2026, 5))
  })
})
