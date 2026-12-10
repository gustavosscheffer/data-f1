import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { withSetup } from '@/test/withSetup'
import { useReplayClock } from '../useReplayClock'

const range = { start: 1_000_000, end: 1_000_000 + 60_000 }

describe('useReplayClock', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] })
  })
  afterEach(() => vi.useRealTimers())

  it('começa parado na largada', () => {
    const [clock] = withSetup(() => useReplayClock(range))
    expect(clock.currentTime.value).toBe(range.start)
    expect(clock.isPlaying.value).toBe(false)
  })

  it('avança pelo tempo real multiplicado pela velocidade', () => {
    const [clock] = withSetup(() => useReplayClock(range))
    clock.speed.value = 4
    clock.play()

    vi.advanceTimersByTime(1000)

    const elapsed = clock.currentTime.value - range.start
    expect(elapsed).toBeGreaterThan(3900)
    expect(elapsed).toBeLessThanOrEqual(4000)
  })

  it('não avança enquanto canAdvance devolve false (carregando dados)', () => {
    let ready = false
    const [clock] = withSetup(() => useReplayClock(range, { canAdvance: () => ready }))
    clock.play()

    vi.advanceTimersByTime(1000)
    expect(clock.currentTime.value).toBe(range.start)
    expect(clock.isPlaying.value).toBe(true)

    ready = true
    vi.advanceTimersByTime(500)
    expect(clock.currentTime.value).toBeGreaterThan(range.start)
  })

  it('para no fim e recomeça do início ao dar play de novo', () => {
    const [clock] = withSetup(() => useReplayClock(range))
    clock.seek(range.end - 100)
    clock.play()
    vi.advanceTimersByTime(500)

    expect(clock.currentTime.value).toBe(range.end)
    expect(clock.isPlaying.value).toBe(false)

    clock.play()
    expect(clock.currentTime.value).toBe(range.start)
  })

  it('seek respeita os limites', () => {
    const [clock] = withSetup(() => useReplayClock(range))
    clock.seek(0)
    expect(clock.currentTime.value).toBe(range.start)
    clock.seek(Number.MAX_SAFE_INTEGER)
    expect(clock.currentTime.value).toBe(range.end)
  })

  it('para o loop quando o componente é desmontado', () => {
    const [clock, app] = withSetup(() => useReplayClock(range))
    clock.play()
    app.unmount()

    expect(clock.isPlaying.value).toBe(false)
    const frozen = clock.currentTime.value
    vi.advanceTimersByTime(1000)
    expect(clock.currentTime.value).toBe(frozen)
  })
})
