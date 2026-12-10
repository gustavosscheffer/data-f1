import type { RaceResult } from '@/api/jolpica'

const STATUS_LABELS: Record<string, string> = {
  Retired: 'Abandono',
  Accident: 'Acidente',
  Collision: 'Colisão',
  'Collision damage': 'Dano de colisão',
  Disqualified: 'Desclassificado',
  'Did not start': 'Não largou',
  'Did not qualify': 'Não se classificou',
  Withdrew: 'Retirou-se',
  Engine: 'Motor',
  Gearbox: 'Câmbio',
  Transmission: 'Transmissão',
  Brakes: 'Freios',
  Suspension: 'Suspensão',
  Electrical: 'Elétrica',
  Hydraulics: 'Hidráulica',
  'Power Unit': 'Unidade de potência',
  'Spun off': 'Rodou',
  'Fuel pressure': 'Pressão de combustível',
  'Oil leak': 'Vazamento de óleo',
  'Water leak': 'Vazamento de água',
  Overheating: 'Superaquecimento',
  Wheel: 'Roda',
  Tyre: 'Pneu',
  Puncture: 'Pneu furado',
  Physical: 'Condição física',
}

function lapsLabel(laps: number): string {
  return `+${laps} ${laps === 1 ? 'volta' : 'voltas'}`
}

export function translateStatus(status: string): string {
  return STATUS_LABELS[status] ?? status
}

export function isClassifiedFinish(result: RaceResult): boolean {
  return (
    result.status === 'Finished' ||
    result.status === 'Lapped' ||
    /^\+\d+ Laps?$/.test(result.status)
  )
}

export function formatResultTime(result: RaceResult, winnerLaps: number): string {
  if (result.status === 'Finished' && result.Time) return result.Time.time

  const oldLapped = /^\+(\d+) Laps?$/.exec(result.status)
  if (oldLapped) return lapsLabel(Number(oldLapped[1]))

  if (result.status === 'Lapped') return lapsLabel(Math.max(1, winnerLaps - Number(result.laps)))

  return translateStatus(result.status)
}

export function getPositionsGained(result: RaceResult): number | null {
  const grid = Number(result.grid)
  if (grid === 0 || !isClassifiedFinish(result)) return null
  return grid - Number(result.position)
}

export function lapTimeToMs(time: string): number {
  const [minutes, seconds] = time.includes(':') ? time.split(':') : ['0', time]
  return Math.round((Number(minutes) * 60 + Number(seconds)) * 1000)
}

export function formatGap(ms: number): string {
  return `+${(ms / 1000).toFixed(3)}`
}
