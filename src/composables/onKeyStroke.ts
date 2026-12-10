import { onMounted, onUnmounted } from 'vue'

export function onKeyStroke(key: string, handler: (event: KeyboardEvent) => void) {
  function listener(event: KeyboardEvent) {
    if (event.key === key) handler(event)
  }
  onMounted(() => window.addEventListener('keydown', listener))
  onUnmounted(() => window.removeEventListener('keydown', listener))
}
