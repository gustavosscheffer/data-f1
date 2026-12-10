import { describe, expect, it } from 'vitest'
import { flushPromises } from '@vue/test-utils'
import { mountWithPlugins } from '@/test/mount'
import AppSidebar from '../AppSidebar.vue'

describe('AppSidebar (menu do celular)', () => {
  it('abre e fecha pelo botão, atualizando aria-expanded', async () => {
    const { wrapper } = await mountWithPlugins(AppSidebar)
    const button = wrapper.get('button[aria-controls="mobile-menu"]')

    expect(button.attributes('aria-expanded')).toBe('false')
    expect(wrapper.find('#mobile-menu').exists()).toBe(false)

    await button.trigger('click')
    expect(button.attributes('aria-expanded')).toBe('true')
    expect(wrapper.find('#mobile-menu').exists()).toBe(true)
  })

  it('fecha sozinho ao trocar de página', async () => {
    const { wrapper, router } = await mountWithPlugins(AppSidebar)
    await wrapper.get('button[aria-controls="mobile-menu"]').trigger('click')

    await router.push('/classificacao')
    await flushPromises()

    expect(wrapper.get('button[aria-controls="mobile-menu"]').attributes('aria-expanded')).toBe(
      'false',
    )
  })

  it('fecha com Esc', async () => {
    const { wrapper } = await mountWithPlugins(AppSidebar)
    await wrapper.get('button[aria-controls="mobile-menu"]').trigger('click')

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await flushPromises()

    expect(wrapper.find('#mobile-menu').exists()).toBe(false)
  })
})
