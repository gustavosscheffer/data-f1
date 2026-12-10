import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises } from '@vue/test-utils'
import RaceAnalysisPanel from '../race/RaceAnalysisPanel.vue'
import LapTimesChart from '@/components/analysis/LapTimesChart.vue'
import PositionsChart from '@/components/analysis/PositionsChart.vue'
import TyreStrategy from '@/components/analysis/TyreStrategy.vue'
import { getRaceResults, getSchedule } from '@/api/jolpica'
import {
  getLaps,
  getPitStops,
  getRaceSessions,
  getSessionDrivers,
  getStints,
  type Lap,
  type SessionDriver,
} from '@/api/openf1'
import { makeRace, makeResult } from '@/test/fixtures'
import { mountWithPlugins } from '@/test/mount'

vi.mock('@/api/jolpica', () => ({
  getSchedule: vi.fn<typeof getSchedule>(),
  getRaceResults: vi.fn<typeof getRaceResults>(),
}))
vi.mock('@/api/openf1', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/api/openf1')>()),
  getRaceSessions: vi.fn<typeof getRaceSessions>(),
  getSessionDrivers: vi.fn<typeof getSessionDrivers>(),
  getLaps: vi.fn<typeof getLaps>(),
  getStints: vi.fn<typeof getStints>(),
  getPitStops: vi.fn<typeof getPitStops>(),
}))

function driver(number: number, acronym: string, team: string): SessionDriver {
  return {
    driver_number: number,
    broadcast_name: acronym,
    full_name: acronym,
    first_name: acronym,
    last_name: acronym,
    name_acronym: acronym,
    team_name: team,
    team_colour: '3671C6',
    headshot_url: null,
  }
}

function lap(driverNumber: number, lapNumber: number, start: number, duration: number): Lap {
  return {
    driver_number: driverNumber,
    lap_number: lapNumber,
    date_start: new Date(Date.parse('2025-12-07T13:00:00Z') + start * 1000).toISOString(),
    lap_duration: duration,
    duration_sector_1: null,
    duration_sector_2: null,
    duration_sector_3: null,
    is_pit_out_lap: false,
    st_speed: null,
  }
}

async function mountPanel(season = 2025) {
  const mounted = await mountWithPlugins(RaceAnalysisPanel, {
    props: { season, round: 24 },
    stubs: { Chart: true },
  })
  await flushPromises()
  return mounted
}

describe('RaceAnalysisPanel', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(getSchedule).mockResolvedValue([makeRace('24', '2025-12-07', { season: '2025' })])
    vi.mocked(getRaceSessions).mockResolvedValue([
      { session_key: 9839, date_start: '2025-12-07T13:00:00+00:00' } as never,
    ])
    vi.mocked(getSessionDrivers).mockResolvedValue([
      driver(1, 'VER', 'Red Bull Racing'),
      driver(4, 'NOR', 'McLaren'),
      driver(81, 'PIA', 'McLaren'),
      driver(16, 'LEC', 'Ferrari'),
    ])
    vi.mocked(getLaps).mockResolvedValue([
      lap(1, 1, 0, 90),
      lap(4, 1, 1, 90),
      lap(81, 1, 2, 90),
      lap(16, 1, 3, 90),
    ])
    vi.mocked(getStints).mockResolvedValue([
      {
        driver_number: 1,
        stint_number: 1,
        lap_start: 1,
        lap_end: 1,
        compound: 'MEDIUM',
        tyre_age_at_start: 0,
      },
    ])
    vi.mocked(getPitStops).mockResolvedValue([])
    vi.mocked(getRaceResults).mockResolvedValue([])
  })

  it('encadeia as queries: sessão pela data e depois os dados da sessão', async () => {
    await mountPanel()

    expect(getRaceSessions).toHaveBeenCalledWith(2025)
    expect(getLaps).toHaveBeenCalledWith(9839)
    expect(getStints).toHaveBeenCalledWith(9839)
  })

  it('mostra os gráficos com os pilotos na ordem de chegada e os 3 primeiros selecionados', async () => {
    const { wrapper } = await mountPanel()

    const order = (drivers: SessionDriver[]) => drivers.map((d) => d.name_acronym)
    expect(order(wrapper.findComponent(PositionsChart).props('drivers'))).toEqual([
      'VER',
      'NOR',
      'PIA',
      'LEC',
    ])
    expect(order(wrapper.findComponent(LapTimesChart).props('drivers'))).toEqual([
      'VER',
      'NOR',
      'PIA',
    ])
    expect(wrapper.findComponent(TyreStrategy).exists()).toBe(true)
    expect(wrapper.text()).toContain('1:30.000')
  })

  it('não busca nada na OpenF1 antes de 2023', async () => {
    const { wrapper } = await mountPanel(2010)

    expect(getRaceSessions).not.toHaveBeenCalled()
    expect(wrapper.text()).toContain('disponíveis a partir de 2023')
  })

  it('avisa quando a OpenF1 não tem a corrida', async () => {
    vi.mocked(getRaceSessions).mockResolvedValue([])

    const { wrapper } = await mountPanel()

    expect(getLaps).not.toHaveBeenCalled()
    expect(wrapper.text()).toContain('Não encontramos os dados desta corrida na OpenF1')
  })

  it('ordena pelo resultado oficial quando ele existe (punições depois da corrida)', async () => {
    vi.mocked(getRaceResults).mockResolvedValue(
      [1, 4, 16, 81].map((number, index) => makeResult(index + 1, { number: String(number) })),
    )

    const { wrapper } = await mountPanel()

    const drivers = wrapper.findComponent(PositionsChart).props('drivers') as SessionDriver[]
    expect(drivers.map((d) => d.name_acronym)).toEqual(['VER', 'NOR', 'LEC', 'PIA'])
  })
})
