export function staleTimeFor(season: number | 'current' | undefined): { staleTime?: number } {
  return typeof season === 'number' && season < new Date().getFullYear()
    ? { staleTime: Infinity }
    : {}
}
