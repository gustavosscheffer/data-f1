import { ref, shallowRef, watch, type Ref, type WatchSource } from 'vue'

export interface UseFetchOptions {
  immediate?: boolean
  watch?: WatchSource[]
}

export interface UseFetchReturn<T> {
  data: Ref<T | undefined>
  error: Ref<string | null>
  isLoading: Ref<boolean>
  execute: () => Promise<void>
}

export function useFetch<T>(
  fetcher: () => Promise<T>,
  options: UseFetchOptions = {},
): UseFetchReturn<T> {
  const data = shallowRef<T>()
  const error = ref<string | null>(null)
  const isLoading = ref(false)

  let lastRequestId = 0

  async function execute() {
    const requestId = ++lastRequestId
    isLoading.value = true
    error.value = null

    try {
      const result = await fetcher()
      if (requestId === lastRequestId) data.value = result
    } catch (e) {
      if (requestId === lastRequestId) {
        error.value = e instanceof Error ? e.message : 'Erro desconhecido'
      }
    } finally {
      if (requestId === lastRequestId) isLoading.value = false
    }
  }

  if (options.watch?.length) {
    watch(options.watch, execute)
  }

  if (options.immediate ?? true) {
    void execute()
  }

  return { data, error, isLoading, execute }
}
