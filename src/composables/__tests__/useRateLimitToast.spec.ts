import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises } from '@vue/test-utils'
import App from '@/App.vue'
import { ApiError } from '@/api/http'
import { getSchedule, getSeasonResults, getSeasonSprintResults, getSeasons } from '@/api/jolpica'
import { mountWithPlugins } from '@/test/mount'

vi.mock('@/api/jolpica', () => ({
  getSchedule: vi.fn<typeof getSchedule>(),
  getSeasons: vi.fn<typeof getSeasons>(),
  getSeasonResults: vi.fn<typeof getSeasonResults>(),
  getSeasonSprintResults: vi.fn<typeof getSeasonSprintResults>(),
}))

const rateLimited = () => new ApiError('Erro 429 ao acessar /x', 429)

function toastsText() {
  return [...document.body.querySelectorAll('[data-pc-name="toast"]')]
    .map((el) => el.textContent)
    .join('')
}

function countToasts() {
  return (toastsText().match(/Muitas requisições/g) ?? []).length
}

describe('useRateLimitToast', () => {
  beforeEach(() => vi.resetAllMocks())

  it('mostra um toast quando a API responde 429', async () => {
    vi.mocked(getSchedule).mockRejectedValue(rateLimited())

    const { wrapper } = await mountWithPlugins(App, { route: '/calendario' })
    await flushPromises()

    expect(countToasts()).toBe(1)
    expect(wrapper.text()).toContain('a API recusou o acesso')
  })

  it('mostra um único toast quando várias buscas falham juntas', async () => {
    vi.mocked(getSeasons).mockRejectedValue(rateLimited())
    vi.mocked(getSeasonResults).mockRejectedValue(rateLimited())
    vi.mocked(getSeasonSprintResults).mockRejectedValue(rateLimited())

    await mountWithPlugins(App, { route: '/comparar?temporada=2025', stubs: { Chart: true } })
    await flushPromises()

    expect(countToasts()).toBe(1)
  })

  it('não mostra toast para outros erros', async () => {
    vi.mocked(getSchedule).mockRejectedValue(new ApiError('Erro 500', 500))

    const { wrapper } = await mountWithPlugins(App, { route: '/calendario' })
    await flushPromises()

    expect(countToasts()).toBe(0)
    expect(wrapper.text()).toContain('Erro 500')
  })
})
