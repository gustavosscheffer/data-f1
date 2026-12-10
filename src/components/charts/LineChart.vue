<script setup lang="ts">
import { computed } from 'vue'
import Chart from 'primevue/chart'
import { useDarkMode } from '@/composables/useDarkMode'
import { useMediaQuery } from '@/composables/useMediaQuery'

export interface LineSeries {
  label: string
  color: string
  data: (number | null)[]
  dashed?: boolean
}

const props = withDefaults(
  defineProps<{
    labels: string[]
    series: LineSeries[]
    yTitle?: string
    reverseY?: boolean
    formatValue?: (value: number) => string
    tooltipTitle?: (index: number) => string
    showPoints?: boolean
    heightClass?: string
  }>(),
  { showPoints: true, heightClass: 'h-80' },
)

const { isDark } = useDarkMode()

const isSmallScreen = useMediaQuery('(max-width: 639px)')

const chartData = computed(() => ({
  labels: props.labels,
  datasets: props.series.map((s) => ({
    label: s.label,
    data: s.data,
    borderColor: s.color,
    backgroundColor: s.color,
    borderDash: s.dashed ? [6, 4] : [],
    borderWidth: 2,
    tension: 0.2,
    pointRadius: props.showPoints ? 2 : 0,
    pointHoverRadius: 4,
    spanGaps: false,
  })),
}))

const chartOptions = computed(() => {
  const text = isDark.value ? '#a1a1aa' : '#71717a'
  const grid = isDark.value ? '#27272a' : '#e4e4e7'
  const format = props.formatValue ?? ((value: number) => String(value))
  const small = isSmallScreen.value
  const font = { family: "'Titillium Web', sans-serif", size: small ? 10 : 12 }

  return {
    maintainAspectRatio: false,
    animation: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: {
        labels: { color: text, font, usePointStyle: true, boxHeight: 6, boxWidth: small ? 6 : 10 },
      },
      tooltip: {
        callbacks: {
          title: (items: { dataIndex: number; label: string }[]) =>
            props.tooltipTitle
              ? props.tooltipTitle(items[0]?.dataIndex ?? 0)
              : (items[0]?.label ?? ''),
          label: (item: { dataset: { label: string }; parsed: { y: number } }) =>
            `${item.dataset.label}: ${format(item.parsed.y)}`,
        },
      },
    },
    scales: {
      x: { ticks: { color: text, font, maxTicksLimit: small ? 8 : 20 }, grid: { color: grid } },
      y: {
        reverse: props.reverseY,
        ticks: { color: text, font, callback: (value: number) => format(value) },
        grid: { color: grid },
        title: { display: Boolean(props.yTitle) && !small, text: props.yTitle, color: text, font },
      },
    },
  }
})
</script>

<template>
  <Chart type="line" :data="chartData" :options="chartOptions" :class="heightClass" />
</template>
