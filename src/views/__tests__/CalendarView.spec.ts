import { afterEach, describe, expect, it, vi } from 'vitest'
import { flushPromises } from '@vue/test-utils'
import { mountWithPlugins } from '@/test/mount'
import CalendarView from '../CalendarView.vue'
import { getSchedule } from '@/api/jolpica'
import { makeRace } from '@/test/fixtures'

vi.mock('@/api/jolpica', () => ({ getSchedule: vi.fn<typeof getSchedule>() }))

async function mountView() {
  const { wrapper } = await mountWithPlugins(CalendarView)
  return wrapper
}

describe('CalendarView', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.mocked(getSchedule).mockReset()
  })

  it('mostra a próxima corrida e todas as etapas', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-03-10T00:00:00Z') })
    vi.mocked(getSchedule).mockResolvedValue([
      makeRace('1', '2026-03-08'),
      makeRace('2', '2026-03-15'),
    ])

    const wrapper = await mountView()
    await flushPromises()

    expect(wrapper.text()).toContain('Calendário 2026')
    expect(wrapper.text()).toContain('Próxima corrida')
    expect(wrapper.text()).toContain('Concluída')
    expect(wrapper.findAll('h3')).toHaveLength(2)
  })

  it('cada etapa leva para a página da corrida', async () => {
    vi.mocked(getSchedule).mockResolvedValue([makeRace('1', '2026-03-08')])

    const wrapper = await mountView()
    await flushPromises()

    expect(wrapper.find('a[href="/corridas/2026/1"]').exists()).toBe(true)
  })

  it('avisa quando a temporada acabou', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-31T00:00:00Z') })
    vi.mocked(getSchedule).mockResolvedValue([makeRace('1', '2026-03-08')])

    const wrapper = await mountView()
    await flushPromises()

    expect(wrapper.text()).toContain('A temporada 2026 foi encerrada')
    expect(wrapper.text()).not.toContain('Próxima corrida')
  })

  it('mostra o erro e permite tentar novamente', async () => {
    vi.mocked(getSchedule).mockRejectedValueOnce(new Error('Falha de rede'))
    vi.mocked(getSchedule).mockResolvedValueOnce([makeRace('1', '2099-03-08')])

    const wrapper = await mountView()
    await flushPromises()
    expect(wrapper.text()).toContain('Falha de rede')

    await wrapper.find('button').trigger('click')
    await flushPromises()
    expect(wrapper.text()).toContain('GP 1')
  })
})
