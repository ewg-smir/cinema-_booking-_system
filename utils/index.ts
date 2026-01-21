export const formatDuration = (minutes: number) => {
  if (!minutes) return '0:00'
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return `${h}:${m.toString().padStart(2, '0')}`
}

export const formatTime = (isoString: string) => {
  if (!isoString) return ''
  return new Date(isoString).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
}

export const formatDate = (isoString: string) => {
  if (!isoString) return '...'
  const date = new Date(isoString)
  const day = date.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' })
  const time = date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
  return `${day} ${time}`
}
