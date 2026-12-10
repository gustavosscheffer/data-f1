import { readonly, ref, watch } from 'vue'

const DARK_CLASS = 'app-dark'
export const THEME_STORAGE_KEY = 'data-f1:theme'

const isDark = ref(document.documentElement.classList.contains(DARK_CLASS))

watch(isDark, (dark) => {
  document.documentElement.classList.toggle(DARK_CLASS, dark)
  try {
    localStorage.setItem(THEME_STORAGE_KEY, dark ? 'dark' : 'light')
  } catch {}
})

export function useDarkMode() {
  function toggleDark() {
    isDark.value = !isDark.value
  }

  return { isDark: readonly(isDark), toggleDark }
}
