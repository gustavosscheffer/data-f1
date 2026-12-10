import { afterEach, describe, expect, it, vi } from 'vitest'
import { flushPromises } from '@vue/test-utils'
import { mountWithPlugins } from '@/test/mount'
import StandingsView from '../StandingsView.vue'
import SeasonSelect from '@/components/common/SeasonSelect.vue'
import {
  getConstructorStandings,
  getDriverStandings,
  getSeasons,
  type ConstructorStanding,
  type DriverStanding,
} from '@/api/jolpica'

vi.mock('@/api/jolpica', () => ({
  getSeasons: vi.fn<typeof getSeasons>(),
  getDriverStandings: vi.fn<typeof getDriverStandings>(),
  getConstructorStandings: vi.fn<typeof getConstructorStandings>(),
}))

const mercedes = { constructorId: 'mercedes', url: '', name: 'Mercedes', nationality: 'German' }

const driverStanding: DriverStanding = {
  position: '1',
  positionText: '1',
  points: '442',
  wins: '10',
  Driver: {
    driverId: 'antonelli',
    code: 'ANT',
    url: '',
    givenName: 'Andrea Kimi',
    familyName: 'Antonelli',
    dateOfBirth: '2006-08-25',
    nationality: 'Italian',
  },
  Constructors: [mercedes],
}

const constructorStanding: ConstructorStanding = {
  position: '1',
  positionText: '1',
  points: '736',
  wins: '13',
  Constructor: mercedes,
}

async function mountView() {
  const { wrapper } = await mountWithPlugins(StandingsView, { route: '/classificacao' })
  return wrapper
}

function selectSeason(wrapper: Awaited<ReturnType<typeof mountView>>, season: number) {
  wrapper.findComponent(SeasonSelect).vm.$emit('update:modelValue', season)
}

describe('StandingsView', () => {
  afterEach(() => {
    vi.mocked(getSeasons).mockReset()
    vi.mocked(getDriverStandings).mockReset()
    vi.mocked(getConstructorStandings).mockReset()
  })

  it('seleciona a temporada mais recente e mostra os pilotos', async () => {
    vi.mocked(getSeasons).mockResolvedValue([2026, 2025])
    vi.mocked(getDriverStandings).mockResolvedValue([driverStanding])
    vi.mocked(getConstructorStandings).mockResolvedValue([constructorStanding])

    const wrapper = await mountView()
    await flushPromises()

    expect(getDriverStandings).toHaveBeenCalledWith(2026)
    expect(getConstructorStandings).toHaveBeenCalledWith(2026)
    expect(wrapper.text()).toContain('Andrea Kimi Antonelli')
  })

  it('busca de novo ao trocar a temporada', async () => {
    vi.mocked(getSeasons).mockResolvedValue([2026, 1955])
    vi.mocked(getDriverStandings).mockResolvedValue([driverStanding])
    vi.mocked(getConstructorStandings).mockResolvedValue([])

    const wrapper = await mountView()
    await flushPromises()

    selectSeason(wrapper, 1955)
    await flushPromises()

    expect(getDriverStandings).toHaveBeenLastCalledWith(1955)
    expect(getConstructorStandings).toHaveBeenLastCalledWith(1955)

    await wrapper.findAll('[role="tab"]')[1]!.trigger('click')
    expect(wrapper.text()).toContain('só começou em 1958')
  })

  it('voltar para uma temporada já vista usa o cache', async () => {
    vi.mocked(getSeasons).mockResolvedValue([2026, 2025])
    vi.mocked(getDriverStandings).mockResolvedValue([driverStanding])
    vi.mocked(getConstructorStandings).mockResolvedValue([constructorStanding])

    const wrapper = await mountView()
    await flushPromises()
    selectSeason(wrapper, 2025)
    await flushPromises()
    selectSeason(wrapper, 2026)
    await flushPromises()

    expect(vi.mocked(getDriverStandings).mock.calls).toEqual([[2026], [2025]])
  })
})
