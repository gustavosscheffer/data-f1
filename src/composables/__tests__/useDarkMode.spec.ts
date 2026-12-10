import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'

async function loadDarkMode() {
  vi.resetModules()
  const module = await import('../useDarkMode')
  return { ...module, ...module.useDarkMode() }
}

describe('useDarkMode', () => {
  beforeEach(() => {
    localStorage.clear()
    document.documentElement.classList.remove('app-dark')
  })
  afterEach(() => document.documentElement.classList.remove('app-dark'))

  it('começa com o tema que o index.html aplicou no <html>', async () => {
    document.documentElement.classList.add('app-dark')
    const { isDark } = await loadDarkMode()
    expect(isDark.value).toBe(true)
  })

  it('alterna a classe do <html> e salva a escolha', async () => {
    const { isDark, toggleDark, THEME_STORAGE_KEY } = await loadDarkMode()

    toggleDark()
    await nextTick()
    expect(isDark.value).toBe(true)
    expect(document.documentElement.classList.contains('app-dark')).toBe(true)
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')

    toggleDark()
    await nextTick()
    expect(document.documentElement.classList.contains('app-dark')).toBe(false)
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light')
  })
})
