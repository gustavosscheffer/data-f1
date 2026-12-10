import { computed, onMounted, onUnmounted, ref, toValue, type MaybeRefOrGetter } from 'vue'

export function useCountdown(target: MaybeRefOrGetter<Date | undefined>) {
  const now = ref(Date.now())
  let timer: ReturnType<typeof setInterval> | undefined

  onMounted(() => {
    timer = setInterval(() => (now.value = Date.now()), 1000)
  })
  onUnmounted(() => clearInterval(timer))

  const remainingMs = computed(() => {
    const date = toValue(target)
    return date ? Math.max(0, date.getTime() - now.value) : 0
  })

  const parts = computed(() => {
    const totalSeconds = Math.floor(remainingMs.value / 1000)
    return {
      days: Math.floor(totalSeconds / 86_400),
      hours: Math.floor((totalSeconds % 86_400) / 3_600),
      minutes: Math.floor((totalSeconds % 3_600) / 60),
      seconds: totalSeconds % 60,
    }
  })

  const isFinished = computed(() => remainingMs.value === 0)

  return { remainingMs, parts, isFinished }
}
