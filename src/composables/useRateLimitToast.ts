import { onUnmounted } from 'vue'
import { useQueryClient } from '@tanstack/vue-query'
import { useToast } from 'primevue/usetoast'
import { isRateLimitError } from '@/api/http'

const MIN_INTERVAL_BETWEEN_TOASTS_MS = 5000

export function useRateLimitToast() {
  const queryClient = useQueryClient()
  const toast = useToast()
  let lastToastAt = 0

  const unsubscribe = queryClient.getQueryCache().subscribe((event) => {
    if (event.type !== 'updated' || event.action.type !== 'error') return
    if (!isRateLimitError(event.action.error)) return

    const now = Date.now()
    if (now - lastToastAt < MIN_INTERVAL_BETWEEN_TOASTS_MS) return
    lastToastAt = now

    toast.add({
      severity: 'error',
      summary: 'Muitas requisições',
      detail:
        'A API de F1 limitou o acesso por alguns instantes. Aguarde um pouco e clique em “Tentar novamente”.',
      life: 8000,
    })
  })

  onUnmounted(unsubscribe)
}
