import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises } from '@vue/test-utils'
import { mountWithPlugins } from '@/test/mount'
import { makeDriver, makeRace, makeResult, mercedes } from '@/test/fixtures'
import HomeView from '../HomeView.vue'
import {
  getConstructorStandings,
  getDriverStandings,
  getRaceResults,
  getSchedule,
  type DriverStanding,
} from '@/api/jolpica'

vi.mock('@/api/jolpica', () => ({
  getSchedule: vi.fn<typeof getSchedule>(),
  getDriverStandings: vi.fn<typeof getDriverStandings>(),
  getConstructorStandings: vi.fn<typeof getConstructorStandings>(),
  getRaceResults: vi.fn<typeof getRaceResults>(),
}))

const races = [makeRace('1', '2026-03-08'), makeRace('2', '2026-03-22', { raceName: 'GP Final' })]

function standing(id: string, position: number, points: string): DriverStanding {
  return {
    position: String(position),
    positionText: String(position),
    points,
    wins: '3',
    Driver: makeDriver(id, { givenName: 'Kimi', familyName: id }),
    Constructors: [mercedes],
  }
}

describe('HomeView', () => {
  beforeEach(() => {
    vi.mocked(getSchedule).mockResolvedValue(races)
    vi.mocked(getDriverStandings).mockResolvedValue([
      standing('Antonelli', 1, '442'),
      standing('Russell', 2, '400'),
    ])
    vi.mocked(getConstructorStandings).mockResolvedValue([
      { position: '1', positionText: '1', points: '842', wins: '13', Constructor: mercedes },
    ])
    vi.mocked(getRaceResults).mockResolvedValue([makeResult(1), makeResult(2), makeResult(3)])
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.clearAllMocks()
  })

  function setToday(date: string) {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(date))
  }

  it('temporada encerrada: mostra o campeão, a diferença e a última corrida', async () => {
    setToday('2026-12-08')
    const { wrapper } = await mountWithPlugins(HomeView, { route: '/' })
    await flushPromises()

    const text = wrapper.text()
    expect(text).toContain('Campeão mundial 2026')
    expect(text).toContain('42 pontos à frente de Russell')
    expect(text).toContain('Campeã de construtores')
    expect(text).toContain('GP Final')
    expect(text).toContain('2 de 2 etapas')
    expect(getRaceResults).toHaveBeenCalledWith(2026, 2)
  })

  it('temporada em andamento: mostra a próxima corrida no lugar do campeão', async () => {
    setToday('2026-03-15')
    const { wrapper } = await mountWithPlugins(HomeView, { route: '/' })
    await flushPromises()

    const text = wrapper.text()
    expect(text).toContain('Próxima corrida')
    expect(text).not.toContain('Campeão mundial')
    expect(text).toContain('1 de 2 etapas')
    expect(getRaceResults).toHaveBeenCalledWith(2026, 1)
  })
})
