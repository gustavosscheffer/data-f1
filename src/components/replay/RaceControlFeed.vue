<script setup lang="ts">
import { computed } from 'vue'
import { Radio } from '@lucide/vue'
import type { RaceControlMessage, SessionDriver } from '@/api/openf1'
import { classifyMessage, type MessageTone } from '@/utils/raceControl'
import { teamColor } from '@/utils/analysis'

const props = defineProps<{
  messages: RaceControlMessage[]
  driversByNumber: Map<number, SessionDriver>
  highlightedDriver: number | null
}>()

const emit = defineEmits<{ select: [driverNumber: number] }>()

const TONE_CLASS: Record<MessageTone, string> = {
  green: 'bg-green-600 text-white',
  yellow: 'bg-yellow-400 text-yellow-950',
  red: 'bg-red-600 text-white',
  blue: 'bg-sky-500 text-white',
  amber: 'bg-amber-500 text-amber-950',
  'black-white':
    'bg-[linear-gradient(135deg,#000_50%,#fff_50%)] text-white [text-shadow:0_0_2px_#000]',
  chequered:
    'bg-[repeating-conic-gradient(#000_0_25%,#fff_0_50%)] bg-[length:8px_8px] text-white [text-shadow:0_0_3px_#000]',
  neutral: 'bg-surface-200 text-surface-700 dark:bg-surface-700 dark:text-surface-100',
}

const items = computed(() =>
  [...props.messages].reverse().map((message, index) => ({
    key: `${message.date}-${props.messages.length - index}`,
    message,
    ...classifyMessage(message),
    driver:
      message.driver_number !== null ? props.driversByNumber.get(message.driver_number) : undefined,
  })),
)
</script>

<template>
  <section class="flex min-h-0 flex-col gap-2" aria-labelledby="race-control-title">
    <h3
      id="race-control-title"
      class="flex items-center gap-2 font-display text-base font-bold tracking-wide text-surface-900 uppercase dark:text-surface-0"
    >
      <Radio class="size-4 text-primary" aria-hidden="true" />
      Direção de prova
      <span class="ml-auto num text-sm text-muted-color">{{ messages.length }}</span>
    </h3>

    <p v-if="!items.length" class="text-sm text-muted-color">Nenhuma mensagem até aqui.</p>

    <TransitionGroup
      v-else
      tag="ol"
      class="flex max-h-80 flex-col gap-1 overflow-y-auto pr-1"
      enter-active-class="transition duration-300 ease-out"
      enter-from-class="-translate-y-2 opacity-0"
    >
      <li
        v-for="item in items"
        :key="item.key"
        class="flex gap-2 border-l-2 bg-surface-50 px-2 py-1.5 text-xs dark:bg-surface-950"
        :class="
          item.driver && item.driver.driver_number === highlightedDriver
            ? 'border-primary'
            : 'border-transparent'
        "
      >
        <span
          class="w-8 shrink-0 pt-0.5 num text-muted-color"
          :title="`Volta ${item.message.lap_number ?? '—'}`"
        >
          {{ item.message.lap_number ? `V${item.message.lap_number}` : '—' }}
        </span>
        <div class="min-w-0 flex-1">
          <div class="mb-0.5 flex flex-wrap items-center gap-1.5">
            <span
              class="rounded-sm px-1.5 py-px font-display text-[0.7rem] font-bold tracking-wide uppercase"
              :class="TONE_CLASS[item.tone]"
            >
              {{ item.label }}
            </span>
            <button
              v-if="item.driver"
              type="button"
              class="inline-flex items-center gap-1 font-display font-bold hover:text-primary"
              :aria-pressed="item.driver.driver_number === highlightedDriver"
              :aria-label="`Destacar ${item.driver.full_name}`"
              @click="emit('select', item.driver.driver_number)"
            >
              <span
                class="h-3 w-1"
                :style="{ background: teamColor(item.driver) }"
                aria-hidden="true"
              />
              {{ item.driver.name_acronym }}
            </button>
          </div>
          <p class="leading-snug break-words">{{ item.message.message }}</p>
        </div>
      </li>
    </TransitionGroup>
  </section>
</template>
