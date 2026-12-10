const TEAM_COLORS: Record<string, string> = {
  red_bull: '#3671C6',
  mclaren: '#FF8000',
  ferrari: '#E8002D',
  mercedes: '#27F4D2',
  aston_martin: '#229971',
  alpine: '#0093CC',
  williams: '#64C4FF',
  rb: '#6692FF',
  sauber: '#52E252',
  audi: '#BB0A30',
  haas: '#B6BABD',
  cadillac: '#A7A9AC',
  alphatauri: '#5E8FAA',
  toro_rosso: '#469BFF',
  alfa: '#C92D4B',
  racing_point: '#F596C8',
  force_india: '#F596C8',
  renault: '#FFF500',
  lotus_f1: '#FFB800',
  manor: '#ED1C24',
  marussia: '#6E0000',
  brawn: '#B8FD6E',
}

export const FALLBACK_TEAM_COLOR = '#9CA3AF'

export function teamColorById(constructorId: string | undefined): string {
  return (constructorId && TEAM_COLORS[constructorId]) || FALLBACK_TEAM_COLOR
}
