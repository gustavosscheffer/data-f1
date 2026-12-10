import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises } from '@vue/test-utils'
import DriverView from '../DriverView.vue'
import DriverSeasonsTable from '@/components/driver/DriverSeasonsTable.vue'
import { useDriversStore } from '@/stores/drivers'
import { getDriver, getDriverResults, getDriverSprintResults } from '@/api/jolpica'
import { makeDriver, makeDriverRace } from '@/test/fixtures'
import { mountWithPlugins } from '@/test/mount'

vi.mock('@/api/jolpica', () => ({
  getDriver: vi.fn<typeof getDriver>(),
  getDriverResults: vi.fn<typeof getDriverResults>(),
  getDriverSprintResults: vi.fn<typeof getDriverSprintResults>(),
}))

describe('DriverView', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(getDriverSprintResults).mockResolvedValue([])
  })

  it('mostra o cabeçalho, os números da carreira e a tabela por temporada', async () => {
    vi.mocked(getDriver).mockResolvedValue(
      makeDriver('hamilton', { givenName: 'Lewis', familyName: 'Hamilton', permanentNumber: '44' }),
    )
    vi.mocked(getDriverResults).mockResolvedValue([
      makeDriverRace(2025, 1, { position: '1', positionText: '1', points: '25' }),
      makeDriverRace(2026, 1, { position: '2', positionText: '2', points: '18' }),
    ])

    const { wrapper } = await mountWithPlugins(DriverView, { props: { driverId: 'hamilton' } })
    await flushPromises()

    expect(wrapper.find('h1').text()).toContain('Lewis Hamilton')
    expect(wrapper.text()).toContain('44')
    expect(wrapper.text()).toContain('2025–2026')
    expect(wrapper.text()).toMatch(/2\s*Corridas/)
    expect(wrapper.text()).toMatch(/43\s*Pontos/)
    expect(wrapper.findComponent(DriverSeasonsTable).findAll('tbody tr')).toHaveLength(2)
    expect(useDriversStore().recentDrivers.map((d) => d.driverId)).toEqual(['hamilton'])
  })

  it('avisa quando o piloto não existe', async () => {
    vi.mocked(getDriver).mockResolvedValue(undefined)
    vi.mocked(getDriverResults).mockResolvedValue([])

    const { wrapper } = await mountWithPlugins(DriverView, { props: { driverId: 'ninguem' } })
    await flushPromises()

    expect(wrapper.text()).toContain('Não encontramos o piloto “ninguem”.')
  })
})
