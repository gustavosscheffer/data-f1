import { computed, ref, shallowRef, toValue, watch, type MaybeRefOrGetter, type Ref } from 'vue'
import { useQueryClient } from '@tanstack/vue-query'
import { locationChunkQuery } from '@/queries/openf1'
import { chunkIndexFor, interpolate, type Point, type Sample } from '@/utils/replay'
import type { ReplayRange } from './useReplayClock'

type Chunk = Map<number, Sample[]>

const KEEP_BEHIND = 1
const KEEP_AHEAD = 3

export function useReplayPositions(
  sessionKey: MaybeRefOrGetter<number | undefined>,
  range: MaybeRefOrGetter<ReplayRange | null>,
  currentTime: Ref<number>,
  speed: Ref<number>,
) {
  const queryClient = useQueryClient()

  const chunks = shallowRef(new Map<number, Chunk>())
  const pending = new Set<number>()
  const error = ref<Error | null>(null)

  const currentIndex = computed(() => {
    const bounds = toValue(range)
    return bounds ? chunkIndexFor(currentTime.value, bounds.start) : 0
  })
  const lastIndex = computed(() => {
    const bounds = toValue(range)
    return bounds ? chunkIndexFor(bounds.end, bounds.start) : 0
  })

  async function loadChunk(index: number) {
    const key = toValue(sessionKey)
    const bounds = toValue(range)
    if (key === undefined || !bounds) return
    if (chunks.value.has(index) || pending.has(index)) return

    pending.add(index)
    try {
      const chunk = await queryClient.fetchQuery(locationChunkQuery(key, bounds.start, index))
      chunks.value = new Map(chunks.value).set(index, chunk)
    } catch (e) {
      error.value = e instanceof Error ? e : new Error(String(e))
    } finally {
      pending.delete(index)
    }
  }

  function syncChunks() {
    const index = currentIndex.value
    const ahead = speed.value >= 8 ? 2 : 1
    for (let i = index; i <= Math.min(index + ahead, lastIndex.value); i++) void loadChunk(i)

    const kept = [...chunks.value].filter(
      ([i]) => i >= index - KEEP_BEHIND && i <= index + KEEP_AHEAD,
    )
    if (kept.length !== chunks.value.size) chunks.value = new Map(kept)
  }

  watch([currentIndex, speed, () => toValue(sessionKey), () => toValue(range)?.start], syncChunks, {
    immediate: true,
  })

  const isBuffering = computed(() => !chunks.value.has(currentIndex.value))

  const positions = computed(() => {
    const t = currentTime.value
    const result = new Map<number, Point>()
    const current = chunks.value.get(currentIndex.value)
    const previous = chunks.value.get(currentIndex.value - 1)
    if (!current) return result

    for (const [driver, samples] of current) {
      const first = samples[0]
      const lastOfPrevious = previous?.get(driver)?.slice(-1)[0]
      const point =
        first && t < first.t && lastOfPrevious
          ? interpolate([lastOfPrevious, first], t)
          : interpolate(samples, t)
      if (point) result.set(driver, point)
    }
    return result
  })

  function retry() {
    error.value = null
    syncChunks()
  }

  return { positions, isBuffering, error, retry }
}
