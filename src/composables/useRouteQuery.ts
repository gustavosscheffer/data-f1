import { computed } from 'vue'
import { useRoute, useRouter, type Router } from 'vue-router'

let pending: Record<string, string | undefined> | null = null

function scheduleQueryUpdate(router: Router, name: string, value: string | undefined) {
  if (!pending) {
    pending = {}
    queueMicrotask(() => {
      const query = { ...router.currentRoute.value.query, ...pending }
      pending = null
      void router.replace({ query })
    })
  }
  pending[name] = value
}

export function useRouteQuery(name: string) {
  const route = useRoute()
  const router = useRouter()

  return computed<string | undefined>({
    get() {
      const value = route.query[name]
      return typeof value === 'string' && value !== '' ? value : undefined
    },
    set(value) {
      scheduleQueryUpdate(router, name, value)
    },
  })
}
