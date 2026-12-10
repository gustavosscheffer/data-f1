const dayMonth = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short' })
const day = new Intl.DateTimeFormat('pt-BR', { day: '2-digit' })
const sessionDateTime = new Intl.DateTimeFormat('pt-BR', {
  weekday: 'short',
  day: '2-digit',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
})

export function formatDateRange(start: Date, end: Date): string {
  const sameMonth = start.getMonth() === end.getMonth() && start.getFullYear() === end.getFullYear()

  return sameMonth
    ? `${day.format(start)} – ${dayMonth.format(end)}`
    : `${dayMonth.format(start)} – ${dayMonth.format(end)}`
}

export function formatSessionDateTime(date: Date): string {
  return sessionDateTime.format(date)
}

export function padTwo(value: number): string {
  return String(value).padStart(2, '0')
}
