import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError, createHttpClient, isRateLimitError } from '../http'
import { getDriverResults, resetJolpicaQueue } from '../jolpica'

let fetchJson: ReturnType<typeof createHttpClient>['fetchJson']

function jsonResponse(body: unknown, status = 200, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), { status, headers })
}

describe('fetchJson', () => {
  beforeEach(() => {
    fetchJson = createHttpClient({ minIntervalMs: 250 }).fetchJson
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  it('lança ApiError com o status, sem tentar de novo, em erros comuns', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse({}, 500))
    vi.stubGlobal('fetch', fetchMock)

    await expect(fetchJson('/x')).rejects.toMatchObject({ name: 'ApiError', status: 500 })
    expect(fetchMock).toHaveBeenCalledOnce()
  })

  it.each([403, 429])('tenta de novo depois de um %i (limite de requisições)', async (status) => {
    vi.useFakeTimers()
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(jsonResponse({}, status, { 'Retry-After': '2' }))
      .mockResolvedValueOnce(jsonResponse({ ok: true }))
    vi.stubGlobal('fetch', fetchMock)

    const promise = fetchJson<{ ok: boolean }>('/x')
    await vi.advanceTimersByTimeAsync(2500)

    await expect(promise).resolves.toEqual({ ok: true })
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('desiste depois de duas novas tentativas', async () => {
    vi.useFakeTimers()
    const fetchMock = vi.fn<typeof fetch>().mockImplementation(async () => jsonResponse({}, 403))
    vi.stubGlobal('fetch', fetchMock)

    const outcome = fetchJson('/x').catch((error: unknown) => error)
    await vi.advanceTimersByTimeAsync(10_000)

    expect(await outcome).toBeInstanceOf(ApiError)
    expect(fetchMock).toHaveBeenCalledTimes(3)
  })

  it('trata "Failed to fetch" (resposta sem CORS) como limite e tenta de novo', async () => {
    vi.useFakeTimers()
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockResolvedValueOnce(jsonResponse({ ok: true }))
    vi.stubGlobal('fetch', fetchMock)

    const promise = fetchJson<{ ok: boolean }>('/x')
    await vi.advanceTimersByTimeAsync(2500)

    await expect(promise).resolves.toEqual({ ok: true })
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('desiste da falha de rede com um ApiError de status 0', async () => {
    vi.useFakeTimers()
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>().mockRejectedValue(new TypeError('Failed to fetch')),
    )

    const outcome = fetchJson('/x').catch((error: unknown) => error)
    await vi.advanceTimersByTimeAsync(10_000)

    const error = await outcome
    expect(error).toMatchObject({ name: 'ApiError', status: 0 })
    expect(isRateLimitError(error)).toBe(true)
  })

  it('não tenta de novo quando a requisição é cancelada', async () => {
    const abort = new DOMException('aborted', 'AbortError')
    const fetchMock = vi.fn<typeof fetch>().mockRejectedValue(abort)
    vi.stubGlobal('fetch', fetchMock)

    await expect(fetchJson('/x')).rejects.toBe(abort)
    expect(fetchMock).toHaveBeenCalledOnce()
  })

  it('faz uma requisição por vez, mesmo quando chamadas em paralelo', async () => {
    let running = 0
    let maxRunning = 0
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>().mockImplementation(async () => {
        running++
        maxRunning = Math.max(maxRunning, running)
        await new Promise((resolve) => setTimeout(resolve, 5))
        running--
        return jsonResponse({})
      }),
    )

    await Promise.all([fetchJson('/a'), fetchJson('/b'), fetchJson('/c')])

    expect(maxRunning).toBe(1)
  })
})

describe('paginação', () => {
  beforeEach(() => resetJolpicaQueue())
  afterEach(() => vi.unstubAllGlobals())

  it('busca todas as páginas até chegar ao total', async () => {
    const page = (rounds: number[]) =>
      jsonResponse({
        MRData: {
          total: '150',
          RaceTable: {
            Races: rounds.map((round) => ({
              season: '2026',
              round: String(round),
              raceName: `GP ${round}`,
              date: '2026-03-08',
              Circuit: {},
              Results: [{ position: '1' }],
            })),
          },
        },
      })
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(page(Array.from({ length: 100 }, (_, i) => i + 1)))
      .mockResolvedValueOnce(page(Array.from({ length: 50 }, (_, i) => i + 101)))
    vi.stubGlobal('fetch', fetchMock)

    const results = await getDriverResults('hamilton')

    expect(results).toHaveLength(150)
    expect(fetchMock.mock.calls.map(([url]) => String(url).split('?')[1])).toEqual([
      'limit=100&offset=0',
      'limit=100&offset=100',
    ])
  })
})

describe('isRateLimitError', () => {
  it('reconhece 403 e 429', () => {
    expect(isRateLimitError(new ApiError('x', 429))).toBe(true)
    expect(isRateLimitError(new ApiError('x', 403))).toBe(true)
    expect(isRateLimitError(new ApiError('x', 500))).toBe(false)
    expect(isRateLimitError(new Error('x'))).toBe(false)
  })
})

describe('clientes independentes', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('a fila de uma API não segura a outra', async () => {
    const started: string[] = []
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>().mockImplementation(async (url) => {
        started.push(String(url))
        await new Promise((resolve) => setTimeout(resolve, 20))
        return jsonResponse({})
      }),
    )
    const a = createHttpClient({ minIntervalMs: 0 })
    const b = createHttpClient({ minIntervalMs: 0 })

    const done = Promise.all([a.fetchJson('/a1'), a.fetchJson('/a2'), b.fetchJson('/b1')])
    await new Promise((resolve) => setTimeout(resolve, 5))

    expect(started).toEqual(['/a1', '/b1'])
    await done
  })
})
