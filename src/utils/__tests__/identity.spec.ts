import { describe, expect, it } from 'vitest'
import { countryCode, nationalityCode } from '../flags'
import { FALLBACK_TEAM_COLOR, teamColorById } from '../teams'

describe('teamColorById', () => {
  it('devolve a cor da equipe conhecida', () => {
    expect(teamColorById('ferrari')).toBe('#E8002D')
  })

  it('usa o cinza neutro para equipes desconhecidas ou sem id', () => {
    expect(teamColorById('minardi')).toBe(FALLBACK_TEAM_COLOR)
    expect(teamColorById(undefined)).toBe(FALLBACK_TEAM_COLOR)
  })
})

describe('bandeiras', () => {
  it('traduz país e nacionalidade da Jolpica para o código ISO', () => {
    expect(countryCode('UAE')).toBe('ae')
    expect(countryCode('UK')).toBe('gb')
    expect(nationalityCode('Monegasque')).toBe('mc')
    expect(nationalityCode('British')).toBe('gb')
  })

  it('devolve undefined quando não conhece', () => {
    expect(countryCode('Atlântida')).toBeUndefined()
    expect(nationalityCode(undefined)).toBeUndefined()
  })
})
