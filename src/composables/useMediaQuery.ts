import { onUnmounted, ref } from 'vue'

export function useMediaQuery(query: string) {
  const media = window.matchMedia(query)
  const matches = ref(media.matches)

  function update(event: MediaQueryListEvent) {
    matches.value = event.matches
  }
  media.addEventListener('change', update)
  onUnmounted(() => media.removeEventListener('change', update))

  return matches
}
