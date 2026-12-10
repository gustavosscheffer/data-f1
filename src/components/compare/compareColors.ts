export const COMPARE_COLORS = {
  a: { light: '#dc2626', dark: '#f87171' },
  b: { light: '#0284c7', dark: '#38bdf8' },
} as const

export type CompareSide = keyof typeof COMPARE_COLORS
