import type { Constructor, Driver, DriverRaceResult, Race, RaceResult } from '@/api/jolpica'

export function makeDriver(id: string, overrides: Partial<Driver> = {}): Driver {
  return {
    driverId: id,
    code: id.slice(0, 3).toUpperCase(),
    url: '',
    givenName: 'Piloto',
    familyName: id,
    dateOfBirth: '2000-01-01',
    nationality: 'Brazilian',
    ...overrides,
  }
}

export const mercedes: Constructor = {
  constructorId: 'mercedes',
  url: '',
  name: 'Mercedes',
  nationality: 'German',
}

export function makeRace(round: string, date: string, overrides: Partial<Race> = {}): Race {
  return {
    season: '2026',
    round,
    url: '',
    raceName: `GP ${round}`,
    Circuit: {
      circuitId: `c${round}`,
      url: '',
      circuitName: `Circuito ${round}`,
      Location: { lat: '0', long: '0', locality: 'Cidade', country: 'País' },
    },
    date,
    time: '14:00:00Z',
    ...overrides,
  }
}

export function makeResult(position: number, overrides: Partial<RaceResult> = {}): RaceResult {
  return {
    number: String(position),
    position: String(position),
    positionText: String(position),
    points: '0',
    Driver: makeDriver(`piloto${position}`),
    Constructor: mercedes,
    grid: String(position),
    laps: '58',
    status: 'Finished',
    ...overrides,
  }
}

export function makeDriverRace(
  season: number,
  round: number,
  overrides: Partial<RaceResult> = {},
): DriverRaceResult {
  const race = makeRace(String(round), `${season}-03-08`, { season: String(season) })
  return {
    season: race.season,
    round: race.round,
    raceName: race.raceName,
    date: race.date,
    Circuit: race.Circuit,
    result: makeResult(Number(overrides.position ?? 5), overrides),
  }
}
