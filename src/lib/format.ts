export const formatDate = (iso?: string | null): string => {
  if (!iso) return ''
  return new Intl.DateTimeFormat('hu-HU', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'Europe/Bucharest',
  }).format(new Date(iso))
}
