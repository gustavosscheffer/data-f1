import type { Lap, PitStop, Session, SessionDriver, Stint } from '@/api/openf1'

export function findSessionForRace(sessions: Session[], raceDate: string): Session | undefined {
  return sessions.find((session) => session.date_start.slice(0, 10) === raceDate)
}

export function teamColor(driver: SessionDriver | undefined): string {
  return driver?.team_colour ? `#${driver.team_colour}` : '#71717a'
}

export function formatLapTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60)
  const rest = (seconds - minutes * 60).toFixed(3).padStart(6, '0')
  return minutes > 0 ? `${minutes}:${rest}` : rest
}

export function getTotalLaps(laps: Lap[]): number {
  return laps.reduce((max, lap) => Math.max(max, lap.lap_number), 0)
}

function finishTime(lap: Lap): number | null {
  if (!lap.date_start || lap.lap_duration === null) return null
  return Date.parse(lap.date_start) + lap.lap_duration * 1000
}

export function getPositionsByLap(laps: Lap[]): Map<number, (number | null)[]> {
  const totalLaps = getTotalLaps(laps)
  const positions = new Map<number, (number | null)[]>()
  for (const lap of laps) {
    if (!positions.has(lap.driver_number)) {
      positions.set(lap.driver_number, Array<number | null>(totalLaps).fill(null))
    }
  }

  for (let lapNumber = 1; lapNumber <= totalLaps; lapNumber++) {
    const order = laps
      .filter((lap) => lap.lap_number === lapNumber)
      .map((lap) => ({ driver: lap.driver_number, time: finishTime(lap) }))
      .filter((entry): entry is { driver: number; time: number } => entry.time !== null)
      .sort((a, b) => a.time - b.time)

    order.forEach(({ driver }, index) => {
      positions.get(driver)![lapNumber - 1] = index + 1
    })
  }

  return positions
}

export function getFinishingOrder(laps: Lap[]): number[] {
  const positions = getPositionsByLap(laps)
  const summary = [...positions.entries()].map(([driver, byLap]) => {
    let lastIndex = byLap.length - 1
    while (lastIndex >= 0 && byLap[lastIndex] === null) lastIndex--
    return { driver, lapsDone: lastIndex + 1, position: byLap[lastIndex] ?? Infinity }
  })
  return summary
    .sort((a, b) => b.lapsDone - a.lapsDone || a.position - b.position)
    .map(({ driver }) => driver)
}

export interface LapTimeOptions {
  hidePitLaps: boolean
  hideFirstLap: boolean
}

export function getLapTimes(
  laps: Lap[],
  pitStops: PitStop[],
  driverNumber: number,
  totalLaps: number,
  { hidePitLaps, hideFirstLap }: LapTimeOptions,
): (number | null)[] {
  const pitInLaps = new Set(
    pitStops.filter((pit) => pit.driver_number === driverNumber).map((pit) => pit.lap_number),
  )
  const times = Array<number | null>(totalLaps).fill(null)

  for (const lap of laps) {
    if (lap.driver_number !== driverNumber || lap.lap_duration === null) continue
    if (hideFirstLap && lap.lap_number === 1) continue
    if (hidePitLaps && (lap.is_pit_out_lap || pitInLaps.has(lap.lap_number))) continue
    times[lap.lap_number - 1] = lap.lap_duration
  }

  return times
}

export function getBestLap(laps: Lap[], driverNumber: number): Lap | undefined {
  return laps
    .filter((lap) => lap.driver_number === driverNumber && lap.lap_duration !== null)
    .sort((a, b) => a.lap_duration! - b.lap_duration!)[0]
}

export const COMPOUND_STYLES: Record<string, { label: string; color: string; text: string }> = {
  SOFT: { label: 'Macio', color: '#ef4444', text: '#ffffff' },
  MEDIUM: { label: 'Médio', color: '#eab308', text: '#1c1917' },
  HARD: { label: 'Duro', color: '#e4e4e7', text: '#18181b' },
  INTERMEDIATE: { label: 'Intermediário', color: '#22c55e', text: '#ffffff' },
  WET: { label: 'Chuva', color: '#3b82f6', text: '#ffffff' },
}

export function compoundStyle(compound: string) {
  return COMPOUND_STYLES[compound] ?? { label: compound, color: '#71717a', text: '#ffffff' }
}

export function getDriverStints(stints: Stint[], driverNumber: number): Stint[] {
  return stints
    .filter((stint) => stint.driver_number === driverNumber)
    .sort((a, b) => a.stint_number - b.stint_number)
}

export function pitStopDuration(
  pit: PitStop,
): { seconds: number; kind: 'parado' | 'pit lane' } | null {
  if (pit.stop_duration) return { seconds: pit.stop_duration, kind: 'parado' }
  const lane = pit.lane_duration ?? pit.pit_duration
  return lane ? { seconds: lane, kind: 'pit lane' } : null
}
