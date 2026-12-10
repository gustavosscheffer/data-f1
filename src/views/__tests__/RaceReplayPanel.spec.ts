import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises } from '@vue/test-utils'
import RaceReplayPanel from '../race/RaceReplayPanel.vue'
import RaceControlFeed from '@/components/replay/RaceControlFeed.vue'
import ReplayLeaderboard from '@/components/replay/ReplayLeaderboard.vue'
import SessionStatusBar from '@/components/replay/SessionStatusBar.vue'
import TrackMap from '@/components/replay/TrackMap.vue'
import { getSchedule } from '@/api/jolpica'
import {
  getLaps,
  getLocations,
  getRaceControl,
  getRaceSessions,
  getSessionDrivers,
  getWeather,
  type Lap,
  type RaceControlMessage,
  type SessionDriver,
} from '@/api/openf1'
import { makeRace } from '@/test/fixtures'
import { mountWithPlugins } from '@/test/mount'

vi.mock('@/api/jolpica', () => ({ getSchedule: vi.fn<typeof getSchedule>() }))
vi.mock('@/api/openf1', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/api/openf1')>()),
  getRaceSessions: vi.fn<typeof getRaceSessions>(),
  getSessionDrivers: vi.fn<typeof getSessionDrivers>(),
  getLaps: vi.fn<typeof getLaps>(),
  getLocations: vi.fn<typeof getLocations>(),
  getRaceControl: vi.fn<typeof getRaceControl>(),
  getWeather: vi.fn<typeof getWeather>(),
}))

const T0 = Date.parse('2025-12-07T13:00:00Z')

function driver(number: number, acronym: string): SessionDriver {
  return {
    driver_number: number,
    broadcast_name: acronym,
    full_name: acronym,
    first_name: acronym,
    last_name: acronym,
    name_acronym: acronym,
    team_name: 'Equipe',
    team_colour: 'FF0000',
    headshot_url: null,
  }
}

function lap(driverNumber: number, lapNumber: number, startSec: number, duration: number): Lap {
  return {
    driver_number: driverNumber,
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

function rc(offsetSec: number, overrides: Partial<RaceControlMessage>): RaceControlMessage {
  return {
    date: new Date(T0 + offsetSec * 1000).toISOString(),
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

async function mountPanel() {
  const mounted = await mountWithPlugins(RaceReplayPanel, { props: { season: 2025, round: 24 } })
  await flushPromises()
  return mounted
}

describe('RaceReplayPanel', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(getSchedule).mockResolvedValue([makeRace('24', '2025-12-07', { season: '2025' })])
    vi.mocked(getRaceSessions).mockResolvedValue([
      { session_key: 9839, date_start: '2025-12-07T13:00:00+00:00' } as never,
    ])
    vi.mocked(getSessionDrivers).mockResolvedValue([driver(1, 'VER'), driver(4, 'NOR')])
    vi.mocked(getLaps).mockResolvedValue([
      lap(1, 1, 0, 90),
      lap(4, 1, 0.5, 91),
      lap(1, 2, 90, 89),
      lap(4, 2, 91.5, 90),
    ])
    vi.mocked(getRaceControl).mockResolvedValue([
      rc(-60, {
        category: 'Flag',
        flag: 'GREEN',
        scope: 'Track',
        message: 'GREEN LIGHT - PIT EXIT OPEN',
      }),
      rc(60, { category: 'SafetyCar', message: 'SAFETY CAR DEPLOYED' }),
    ])
    vi.mocked(getWeather).mockResolvedValue([
      {
        date: new Date(T0 - 30_000).toISOString(),
        air_temperature: 27.4,
        track_temperature: 34.6,
        humidity: 55,
        pressure: 1016,
        rainfall: 0,
        wind_speed: 3,
        wind_direction: 67,
      },
    ])
    vi.mocked(getLocations).mockImplementation(async (_key, from, _to, driverNumber) => {
      const at = (d: number, seconds: number, x: number) => ({
        driver_number: d,
        date: new Date(from.getTime() + seconds * 1000).toISOString(),
        x,
        y: 100,
        z: 0,
      })
      return driverNumber
        ? [at(driverNumber, 0, 10), at(driverNumber, 30, 500), at(driverNumber, 60, 10)]
        : [at(1, 0, 10), at(1, 1, 20), at(4, 0, 5), at(4, 1, 15)]
    })
  })

  it('desenha o traçado a partir da volta mais rápida', async () => {
    const { wrapper } = await mountPanel()

    const [, from, to, driverNumber] = vi.mocked(getLocations).mock.calls.find((c) => c[3])!
    expect(driverNumber).toBe(1)
    expect(from.getTime()).toBe(T0 + 90_000)
    expect(to.getTime()).toBe(T0 + 179_000)
    expect(wrapper.findComponent(TrackMap).props('outline')).toHaveLength(3)
  })

  it('carrega o primeiro bloco de posições e mostra os carros na largada', async () => {
    const { wrapper } = await mountPanel()

    const chunkCalls = vi.mocked(getLocations).mock.calls.filter((c) => c[3] === undefined)
    expect(chunkCalls[0]![1].getTime()).toBe(T0)
    const cars = wrapper.findComponent(TrackMap).props('cars') as { label: string }[]
    expect(cars.map((c) => c.label).sort()).toEqual(['NOR', 'VER'])
    expect(wrapper.text()).toContain('Volta 1/2')
  })

  it('mostra o status da pista, o clima e só as mensagens já publicadas', async () => {
    const { wrapper } = await mountPanel()

    expect(wrapper.findComponent(SessionStatusBar).props('status')).toBe('green')
    expect(wrapper.findComponent(SessionStatusBar).text()).toContain('27.4')
    const messages = wrapper
      .findComponent(RaceControlFeed)
      .props('messages') as RaceControlMessage[]
    expect(messages.map((m) => m.message)).toEqual(['GREEN LIGHT - PIT EXIT OPEN'])
  })

  it('destaca o piloto clicado numa mensagem da direção de prova', async () => {
    const { wrapper } = await mountPanel()

    wrapper.findComponent(RaceControlFeed).vm.$emit('select', 1)
    await flushPromises()

    expect(wrapper.findComponent(TrackMap).props('highlightedDriver')).toBe(1)
  })

  it('destaca o piloto clicado na classificação', async () => {
    const { wrapper } = await mountPanel()

    wrapper.findComponent(ReplayLeaderboard).vm.$emit('select', 4)
    await flushPromises()

    expect(wrapper.findComponent(TrackMap).props('highlightedDriver')).toBe(4)
  })
})
