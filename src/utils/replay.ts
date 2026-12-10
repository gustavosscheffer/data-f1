import type { Lap, LocationSample } from '@/api/openf1'

export interface Sample {
  t: number
  x: number
  y: number
}

export interface Point {
  x: number
  y: number
}

export const CHUNK_MS = 60_000

export function groupByDriver(samples: LocationSample[]): Map<number, Sample[]> {
  const byDriver = new Map<number, Sample[]>()
  for (const { driver_number, date, x, y } of samples) {
    if (x === 0 && y === 0) continue
    const list = byDriver.get(driver_number) ?? []
    list.push({ t: Date.parse(date), x, y })
    byDriver.set(driver_number, list)
  }
  for (const list of byDriver.values()) list.sort((a, b) => a.t - b.t)
  return byDriver
}

export function interpolate(samples: Sample[], t: number, maxGapMs = 5000): Point | null {
  if (samples.length === 0) return null
  let low = 0
  let high = samples.length - 1
  if (t < samples[low]!.t || t > samples[high]!.t) return null

  while (high - low > 1) {
    const mid = (low + high) >> 1
    if (samples[mid]!.t <= t) low = mid
    else high = mid
  }

  const a = samples[low]!
  const b = samples[high]!
  if (b.t - a.t > maxGapMs) return null
  if (b.t === a.t) return { x: a.x, y: a.y }
  const ratio = (t - a.t) / (b.t - a.t)
  return { x: a.x + (b.x - a.x) * ratio, y: a.y + (b.y - a.y) * ratio }
}

export function chunkIndexFor(t: number, start: number): number {
  return Math.max(0, Math.floor((t - start) / CHUNK_MS))
}

export function getBounds(points: Point[], paddingRatio = 0.05) {
  const xs = points.map((p) => p.x)
  const ys = points.map((p) => p.y)
  const minX = Math.min(...xs)
  const maxX = Math.max(...xs)
  const minY = Math.min(...ys)
  const maxY = Math.max(...ys)
  const pad = Math.max(maxX - minX, maxY - minY) * paddingRatio
  return {
    minX: minX - pad,
    minY: minY - pad,
    width: maxX - minX + pad * 2,
    height: maxY - minY + pad * 2,
  }
}

function lapEnd(lap: Lap): number | null {
  if (!lap.date_start || lap.lap_duration === null) return null
  return Date.parse(lap.date_start) + lap.lap_duration * 1000
}

export function getRaceWindow(laps: Lap[]): { start: number; end: number } | null {
  const starts = laps
    .filter((lap) => lap.lap_number === 1 && lap.date_start)
    .map((lap) => Date.parse(lap.date_start!))
  const ends = laps.map(lapEnd).filter((t): t is number => t !== null)
  if (!starts.length || !ends.length) return null
  return { start: Math.min(...starts), end: Math.max(...ends) }
}

export interface LeaderboardEntry {
  driverNumber: number
  lapsCompleted: number
}

export function getLeaderboardAt(laps: Lap[], t: number): LeaderboardEntry[] {
  const byDriver = new Map<number, { lapsCompleted: number; lastCross: number }>()

  for (const lap of laps) {
    const entry = byDriver.get(lap.driver_number) ?? { lapsCompleted: 0, lastCross: 0 }
    const end = lapEnd(lap)
    if (end !== null && end <= t && lap.lap_number > entry.lapsCompleted) {
      entry.lapsCompleted = lap.lap_number
      entry.lastCross = end
    }
    byDriver.set(lap.driver_number, entry)
  }

  return [...byDriver.entries()]
    .sort(([, a], [, b]) => b.lapsCompleted - a.lapsCompleted || a.lastCross - b.lastCross)
    .map(([driverNumber, { lapsCompleted }]) => ({ driverNumber, lapsCompleted }))
}

export function getCurrentLap(laps: Lap[], t: number, totalLaps: number): number {
  const leaderDone = getLeaderboardAt(laps, t)[0]?.lapsCompleted ?? 0
  return Math.min(leaderDone + 1, totalLaps)
}

export function formatElapsed(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000))
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = String(totalSeconds % 60).padStart(2, '0')
  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, '0')}:${seconds}`
    : `${minutes}:${seconds}`
}
