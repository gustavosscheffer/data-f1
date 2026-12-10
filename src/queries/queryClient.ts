import { QueryClient } from '@tanstack/vue-query'

const MINUTE = 60 * 1000

export function createAppQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 10 * MINUTE,
        gcTime: 30 * MINUTE,
        retry: false,
        refetchOnWindowFocus: false,
      },
    },
  })
}
