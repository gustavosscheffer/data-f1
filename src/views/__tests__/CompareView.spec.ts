import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises } from '@vue/test-utils'
import CompareView from '../CompareView.vue'
import ComparisonControls from '@/components/compare/ComparisonControls.vue'
import DriverPicker from '@/components/compare/DriverPicker.vue'
import PointsProgressChart from '@/components/compare/PointsProgressChart.vue'
import SeasonSelect from '@/components/common/SeasonSelect.vue'
import { getSeasonResults, getSeasonSprintResults, getSeasons } from '@/api/jolpica'
import { makeDriver, makeDriverRace } from '@/test/fixtures'
import { mountWithPlugins } from '@/test/mount'

vi.mock('@/api/jolpica', () => ({
  getSeasons: vi.fn<typeof getSeasons>(),
  getSeasonResults: vi.fn<typeof getSeasonResults>(),
  getSeasonSprintResults: vi.fn<typeof getSeasonSprintResults>(),
}))

const drivers = ['antonelli', 'russell', 'verstappen'].map((id) => makeDriver(id))

function seasonResults(season: number, ids = ['antonelli', 'russell', 'verstappen']) {
  return [1, 2].flatMap((round) =>
    ids.map((id, index) =>
      makeDriverRace(season, round, {
        Driver: drivers.find((d) => d.driverId === id) ?? makeDriver(id),
        position: String(index + 1),
        positionText: String(index + 1),
        points: String([25, 18, 15][index] ?? 0),
      }),
    ),
  )
}

async function mountView(route = '/comparar') {
  const mounted = await mountWithPlugins(CompareView, { route, stubs: { Chart: true } })
  await flushPromises()
  return mounted
}

describe('CompareView', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(getSeasons).mockResolvedValue([2026, 2025])
    vi.mocked(getSeasonResults).mockImplementation(async (season) =>
      season === 2025 ? seasonResults(2025, ['verstappen', 'russell']) : seasonResults(2026),
    )
    vi.mocked(getSeasonSprintResults).mockResolvedValue([])
  })

  it('compara por padrão os dois primeiros da temporada mais recente', async () => {
    const { wrapper } = await mountView()
    const controls = wrapper.findComponent(ComparisonControls)

    expect(controls.props()).toMatchObject({
      season: 2026,
      driverA: 'antonelli',
      driverB: 'russell',
    })
    expect(wrapper.text()).toMatch(/50\s*Pontos\s*36/)
  })

  it('usa a temporada e os pilotos da URL', async () => {
    const { wrapper } = await mountView('/comparar?temporada=2026&a=verstappen&b=antonelli')

    expect(wrapper.findComponent(ComparisonControls).props()).toMatchObject({
      driverA: 'verstappen',
      driverB: 'antonelli',
    })
  })

  it('grava a escolha na URL sem buscar dados de novo', async () => {
    const { wrapper, router } = await mountView()

    wrapper.findAllComponents(DriverPicker)[1]!.vm.$emit('update:modelValue', 'verstappen')
    await flushPromises()

    expect(router.currentRoute.value.query).toMatchObject({ b: 'verstappen' })
    expect(getSeasonResults).toHaveBeenCalledOnce()
  })

  it('inverte os pilotos', async () => {
    const { wrapper, router } = await mountView()

    await wrapper.find('button[aria-label="Inverter pilotos"]').trigger('click')
    await flushPromises()

    expect(router.currentRoute.value.query).toMatchObject({ a: 'russell', b: 'antonelli' })
  })

  it('troca um piloto que não correu na nova temporada', async () => {
    const { wrapper } = await mountView('/comparar?a=antonelli&b=russell')

    wrapper.findComponent(SeasonSelect).vm.$emit('update:modelValue', 2025)
    await flushPromises()

    expect(wrapper.findComponent(ComparisonControls).props()).toMatchObject({
      season: 2025,
      driverA: 'verstappen',
      driverB: 'russell',
    })
  })

  it('monta o gráfico com os pontos acumulados por etapa', async () => {
    const { wrapper } = await mountView()
    const chart = wrapper.findComponent(PointsProgressChart)

    expect(chart.props('labels')).toEqual(['1', '2'])
    expect(chart.props('series').map((s: { data: (number | null)[] }) => s.data)).toEqual([
      [25, 50],
      [18, 36],
    ])
  })
})
