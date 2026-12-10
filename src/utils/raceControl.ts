import type { RaceControlMessage, WeatherSample } from '@/api/openf1'

export type TrackStatus = 'unknown' | 'green' | 'yellow' | 'vsc' | 'sc' | 'red' | 'chequered'

export function getMessagesUntil(messages: RaceControlMessage[], time: number) {
  return messages.filter((message) => Date.parse(message.date) <= time)
}

export function getTrackStatus(messages: RaceControlMessage[], time: number): TrackStatus {
  let status: TrackStatus = 'unknown'
  for (const message of getMessagesUntil(messages, time)) {
    const text = message.message.toUpperCase()
    if (message.category === 'SafetyCar') {
      if (text.includes('VIRTUAL SAFETY CAR DEPLOYED')) status = 'vsc'
      else if (text.includes('SAFETY CAR DEPLOYED')) status = 'sc'
      continue
    }
    if (message.category !== 'Flag' || message.scope !== 'Track') continue
    switch (message.flag) {
      case 'GREEN':
      case 'CLEAR':
        status = 'green'
        break
      case 'YELLOW':
      case 'DOUBLE YELLOW':
        status = 'yellow'
        break
      case 'RED':
        status = 'red'
        break
      case 'CHEQUERED':
        status = 'chequered'
        break
    }
  }
  return status
}

export function getWeatherAt(samples: WeatherSample[], time: number): WeatherSample | undefined {
  let current = samples[0]
  for (const sample of samples) {
    if (Date.parse(sample.date) > time) break
    current = sample
  }
  return current
}

export type MessageTone =
  'green' | 'yellow' | 'red' | 'blue' | 'amber' | 'black-white' | 'chequered' | 'neutral'

export function classifyMessage(message: RaceControlMessage): { label: string; tone: MessageTone } {
  const text = message.message.toUpperCase()

  if (message.category === 'Flag') {
    if (message.scope === 'Sector') {
      const sector = message.sector !== null ? ` ${message.sector}` : ''
      if (message.flag === 'CLEAR') return { label: `Setor${sector} livre`, tone: 'green' }
      if (message.flag === 'YELLOW' || message.flag === 'DOUBLE YELLOW') {
        const label = message.flag === 'YELLOW' ? 'Amarela' : 'Amarela dupla'
        return { label: `${label} · setor${sector}`, tone: 'yellow' }
      }
    }
    switch (message.flag) {
      case 'GREEN':
        return { label: 'Verde', tone: 'green' }
      case 'CLEAR':
        return { label: 'Pista livre', tone: 'green' }
      case 'YELLOW':
        return { label: 'Amarela', tone: 'yellow' }
      case 'DOUBLE YELLOW':
        return { label: 'Amarela dupla', tone: 'yellow' }
      case 'RED':
        return { label: 'Vermelha', tone: 'red' }
      case 'BLUE':
        return { label: 'Azul', tone: 'blue' }
      case 'BLACK AND WHITE':
        return { label: 'Preta e branca', tone: 'black-white' }
      case 'CHEQUERED':
        return { label: 'Quadriculada', tone: 'chequered' }
      default:
        return { label: 'Bandeira', tone: 'neutral' }
    }
  }
  if (message.category === 'SafetyCar') {
    return { label: text.includes('VIRTUAL') ? 'VSC' : 'Safety car', tone: 'amber' }
  }
  if (message.category === 'SessionStatus') return { label: 'Sessão', tone: 'neutral' }
  if (message.category === 'Drs') return { label: 'DRS', tone: 'neutral' }
  if (text.includes('PENALTY')) return { label: 'Punição', tone: 'red' }
  if (text.includes('DELETED')) return { label: 'Volta anulada', tone: 'neutral' }
  if (/STEWARDS|INVESTIGATION|NOTED|REVIEWED/.test(text)) {
    return { label: 'Comissários', tone: 'neutral' }
  }
  return { label: 'Aviso', tone: 'neutral' }
}
