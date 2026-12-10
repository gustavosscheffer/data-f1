export class ApiError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

const MAX_RETRIES = 2
export const NETWORK_ERROR_STATUS = 0
const RATE_LIMIT_STATUSES = new Set([NETWORK_ERROR_STATUS, 403, 429])

export function isRateLimitError(error: unknown): boolean {
  return error instanceof ApiError && RATE_LIMIT_STATUSES.has(error.status)
}

async function fetchOrNetworkError(url: string, init?: RequestInit): Promise<Response> {
  try {
    return await fetch(url, init)
  } catch (error) {
    if (error instanceof TypeError) {
      throw new ApiError(`Falha de rede ao acessar ${url}`, NETWORK_ERROR_STATUS)
    }
    throw error
  }
}

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export interface HttpClientOptions {
  minIntervalMs: number
}

export interface HttpClient {
  fetchJson: <T>(url: string, init?: RequestInit) => Promise<T>
  reset: () => void
}

export function createHttpClient({ minIntervalMs }: HttpClientOptions): HttpClient {
  let queueTail: Promise<unknown> = Promise.resolve()
  let lastRequestAt = 0

  function enqueue<T>(task: () => Promise<T>): Promise<T> {
    const run = queueTail.then(async () => {
      const waitMs = lastRequestAt + minIntervalMs - Date.now()
      if (waitMs > 0) await wait(waitMs)
      lastRequestAt = Date.now()
      return task()
    })
    queueTail = run.catch(() => undefined)
    return run
  }

  async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
    for (let attempt = 0; ; attempt++) {
      let response: Response
      try {
        response = await enqueue(() => fetchOrNetworkError(url, init))
      } catch (error) {
        if (!isRateLimitError(error) || attempt >= MAX_RETRIES) throw error
        await wait((attempt + 1) * 2000)
        continue
      }

      if (RATE_LIMIT_STATUSES.has(response.status) && attempt < MAX_RETRIES) {
        const retryAfterSeconds = Number(response.headers.get('Retry-After')) || attempt + 1
        await wait(retryAfterSeconds * 1000)
        continue
      }

      if (!response.ok) {
        throw new ApiError(`Erro ${response.status} ao acessar ${url}`, response.status)
      }

      return (await response.json()) as T
    }
  }

  function reset() {
    queueTail = Promise.resolve()
    lastRequestAt = 0
  }

  return { fetchJson, reset }
}
