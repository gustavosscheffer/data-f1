import { onUnmounted, ref, toValue, watch, type MaybeRefOrGetter } from 'vue'

export interface ReplayRange {
  start: number
  end: number
}

export interface ReplayClockOptions {
  canAdvance?: () => boolean
}

const MAX_FRAME_DELTA_MS = 250

export function useReplayClock(
  range: MaybeRefOrGetter<ReplayRange | null>,
  options: ReplayClockOptions = {},
) {
  const currentTime = ref(0)
  const isPlaying = ref(false)
  const speed = ref(1)

  let frameId: number | null = null
  let lastFrameAt: number | null = null

  watch(
    () => toValue(range)?.start,
    (start) => {
      pause()
      if (start !== undefined) currentTime.value = start
    },
    { immediate: true },
  )

  function tick(now: number) {
    const bounds = toValue(range)
    if (!bounds || !isPlaying.value) return

    if (lastFrameAt !== null && (options.canAdvance?.() ?? true)) {
      const delta = Math.min(now - lastFrameAt, MAX_FRAME_DELTA_MS)
      currentTime.value = Math.min(bounds.end, currentTime.value + delta * speed.value)
    }
    lastFrameAt = now

    if (currentTime.value >= bounds.end) {
      pause()
      return
    }
    frameId = requestAnimationFrame(tick)
  }

  function play() {
    const bounds = toValue(range)
    if (!bounds || isPlaying.value) return
    if (currentTime.value >= bounds.end) currentTime.value = bounds.start
    isPlaying.value = true
    lastFrameAt = null
    frameId = requestAnimationFrame(tick)
  }

  function pause() {
    isPlaying.value = false
    if (frameId !== null) cancelAnimationFrame(frameId)
    frameId = null
  }

  function toggle() {
    if (isPlaying.value) pause()
    else play()
  }

  function seek(time: number) {
    const bounds = toValue(range)
    if (!bounds) return
    currentTime.value = Math.min(bounds.end, Math.max(bounds.start, time))
  }

  onUnmounted(pause)

  return { currentTime, isPlaying, speed, play, pause, toggle, seek }
}
