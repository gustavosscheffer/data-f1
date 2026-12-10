<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue'
import Button from '@/volt/Button.vue'
import Select from '@/volt/Select.vue'
import Slider from '@/volt/Slider.vue'
import { formatElapsed } from '@/utils/replay'

const speed = defineModel<number>('speed', { required: true })

const props = defineProps<{
  isPlaying: boolean
  isBuffering: boolean
  currentTime: number
  start: number
  end: number
  currentLap: number
  totalLaps: number
}>()

const emit = defineEmits<{ toggle: []; seek: [time: number] }>()

const SPEEDS = [1, 2, 4, 8, 16].map((value) => ({ value, label: `${value}x` }))

const sliderValue = ref(0)
let seekTimer: ReturnType<typeof setTimeout> | undefined
let isDragging = false

watch(
  () => props.currentTime,
  (time) => {
    if (!isDragging) sliderValue.value = Math.round((time - props.start) / 1000)
  },
  { immediate: true },
)

function onSlide(seconds: number | number[]) {
  const value = Array.isArray(seconds) ? seconds[0]! : seconds
  isDragging = true
  sliderValue.value = value
  clearTimeout(seekTimer)
  seekTimer = setTimeout(() => {
    isDragging = false
    emit('seek', props.start + value * 1000)
  }, 300)
}

onUnmounted(() => clearTimeout(seekTimer))

const elapsed = computed(() => formatElapsed(sliderValue.value * 1000))
const total = computed(() => formatElapsed(props.end - props.start))
</script>

<template>
  <div class="flex flex-col gap-3">
    <div class="flex flex-wrap items-center gap-3">
      <Button
        :label="isPlaying ? 'Pausar' : 'Reproduzir'"
        :aria-label="isPlaying ? 'Pausar' : 'Reproduzir'"
        class="w-32"
        @click="emit('toggle')"
      />
      <Select
        v-model="speed"
        :options="SPEEDS"
        option-label="label"
        option-value="value"
        aria-label="Velocidade"
        class="w-24"
      />
      <span class="text-lg font-bold tabular-nums">Volta {{ currentLap }}/{{ totalLaps }}</span>
      <span class="text-sm text-muted-color tabular-nums">{{ elapsed }} / {{ total }}</span>
      <span v-if="isBuffering && isPlaying" class="animate-pulse text-sm text-primary">
        Carregando posições…
      </span>
    </div>
    <Slider
      :model-value="sliderValue"
      :min="0"
      :max="Math.round((end - start) / 1000)"
      aria-label="Linha do tempo da corrida"
      @update:model-value="onSlide"
    />
  </div>
</template>
