import { describe, expect, it, vi } from 'vitest'
import { flushPromises } from '@vue/test-utils'
import { nextTick, ref } from 'vue'
import { useFetch } from '../useFetch'

function deferred<T>() {
  let resolve!: (value: T) => void
  const promise = new Promise<T>((r) => (resolve = r))
  return { promise, resolve }
}

describe('useFetch', () => {
  it('busca imediatamente e expõe os dados', async () => {
    const { data, isLoading } = useFetch(() => Promise.resolve('ok'))
    expect(isLoading.value).toBe(true)

    await flushPromises()
    expect(data.value).toBe('ok')
    expect(isLoading.value).toBe(false)
  })

  it('expõe a mensagem de erro', async () => {
    const { data, error } = useFetch(() => Promise.reject(new Error('falhou')))
    await flushPromises()

    expect(error.value).toBe('falhou')
    expect(data.value).toBeUndefined()
  })

  it('não busca com immediate: false até chamar execute', async () => {
    const fetcher = vi.fn<() => Promise<number>>(() => Promise.resolve(1))
    const { execute } = useFetch(fetcher, { immediate: false })
    expect(fetcher).not.toHaveBeenCalled()

    await execute()
    expect(fetcher).toHaveBeenCalledOnce()
  })

  it('busca de novo quando uma fonte observada muda', async () => {
    const season = ref(2025)
    const { data } = useFetch(() => Promise.resolve(season.value), { watch: [season] })
    await flushPromises()
    expect(data.value).toBe(2025)

    season.value = 2026
    await nextTick()
    await flushPromises()
    expect(data.value).toBe(2026)
  })

  it('ignora a resposta de uma requisição antiga que chega atrasada', async () => {
    const slow = deferred<string>()
    const fast = deferred<string>()
    const responses = [slow.promise, fast.promise]

    const { data, execute } = useFetch(() => responses.shift()!)
    void execute()

    fast.resolve('nova')
    await flushPromises()
    slow.resolve('antiga')
    await flushPromises()

    expect(data.value).toBe('nova')
  })
})
