import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises } from '@vue/test-utils'
import App from '@/App.vue'
import RaceView from '../RaceView.vue'
import NotFoundView from '../NotFoundView.vue'
import RaceAnalysisPanel from '../race/RaceAnalysisPanel.vue'
import { getQualifyingResults, getRaceResults, getSchedule } from '@/api/jolpica'
import { getRaceSessions } from '@/api/openf1'
import { makeRace, makeResult } from '@/test/fixtures'
import { mountWithPlugins } from '@/test/mount'

vi.mock('@/api/jolpica', () => ({
  getSchedule: vi.fn<typeof getSchedule>(),
  getRaceResults: vi.fn<typeof getRaceResults>(),
  getQualifyingResults: vi.fn<typeof getQualifyingResults>(),
}))
vi.mock('@/api/openf1', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/api/openf1')>()),
  getRaceSessions: vi.fn<typeof getRaceSessions>(),
}))

const schedule = [
  makeRace('1', '2026-03-08', { raceName: 'Australian Grand Prix' }),
  makeRace('2', '2026-03-15', { raceName: 'Chinese Grand Prix' }),
]

async function visit(url: string) {
  const mounted = await mountWithPlugins(App, { route: url, stubs: { Chart: true } })
  await flushPromises()
  return mounted
}

describe('RaceView', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(getSchedule).mockImplementation(async (season) =>
      schedule.map((race) => ({ ...race, season: String(season) })),
    )
    vi.mocked(getQualifyingResults).mockResolvedValue([])
    vi.mocked(getRaceResults).mockResolvedValue([])
    vi.mocked(getRaceSessions).mockResolvedValue([])
  })

  it('mostra o cabeçalho, o pódio e o resultado da etapa', async () => {
    vi.mocked(getRaceResults).mockResolvedValue([
      makeResult(1, { Time: { time: '1:27:36.635' }, points: '25' }),
      makeResult(2, { Time: { time: '+1.672' }, points: '18' }),
      makeResult(3, { status: 'Lapped', laps: '57' }),
    ])

    const { wrapper } = await visit('/corridas/2026/1')

    expect(getRaceResults).toHaveBeenCalledWith(2026, 1)
    expect(wrapper.find('h1').text()).toBe('Australian Grand Prix')
    expect(wrapper.text()).toContain('Próxima etapa: Chinese Grand Prix')
    expect(wrapper.text()).toContain('+1 volta')
  })

  it('busca de novo quando a etapa muda (o componente é reaproveitado)', async () => {
    const { wrapper, router } = await visit('/corridas/2026/1')
    const instanceId = wrapper.findComponent(RaceView).vm.$.uid

    await router.push('/corridas/2026/2')
    await flushPromises()

    expect(wrapper.findComponent(RaceView).vm.$.uid).toBe(instanceId)
    expect(getRaceResults).toHaveBeenLastCalledWith(2026, 2)
    expect(getSchedule).toHaveBeenCalledOnce()
    expect(wrapper.find('h1').text()).toBe('Chinese Grand Prix')
    expect(wrapper.text()).toContain('Esta corrida ainda não aconteceu.')
  })

  it('avisa quando a etapa não existe na temporada', async () => {
    const { wrapper } = await visit('/corridas/2026/99')

    expect(wrapper.text()).toContain('Não encontramos a etapa 99 da temporada 2026.')
  })

  it('a aba Análise é uma rota filha, com URL própria', async () => {
    const { wrapper, router } = await visit('/corridas/2026/1')

    await wrapper.find('a[href="/corridas/2026/1/analise"]').trigger('click')
    await flushPromises()

    expect(router.currentRoute.value.name).toBe('race-analysis')
    expect(wrapper.findComponent(RaceAnalysisPanel).props()).toEqual({ season: 2026, round: 1 })
  })

  it('a próxima etapa mantém a aba atual', async () => {
    const { wrapper } = await visit('/corridas/2026/1/analise')

    expect(wrapper.find('a[href="/corridas/2026/2/analise"]').text()).toContain(
      'Chinese Grand Prix',
    )
  })

  it('não mostra a aba Análise antes de 2023', async () => {
    const { wrapper } = await visit('/corridas/2010/1')

    expect(wrapper.find('a[href="/corridas/2010/1/analise"]').exists()).toBe(false)
  })
})

describe('rotas', () => {
  beforeEach(() => {
    vi.mocked(getSchedule).mockResolvedValue(schedule)
    vi.mocked(getRaceResults).mockResolvedValue([])
    vi.mocked(getQualifyingResults).mockResolvedValue([])
  })

  it('converte os params da URL em props numéricas', async () => {
    const { wrapper } = await visit('/corridas/2026/2')

    expect(wrapper.findComponent(RaceView).props()).toEqual({ season: 2026, round: 2 })
  })

  it('manda caminhos inválidos para o 404', async () => {
    const { wrapper } = await visit('/corridas/abc/1')

    expect(wrapper.findComponent(NotFoundView).exists()).toBe(true)
  })
})
