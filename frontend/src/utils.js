export function fullName(person) {
  if (!person) return ''
  const apellidos = person.apellidos || person.apellido || ''
  return [person.nombre, apellidos].filter(Boolean).join(' ')
}

export function formatDate(value) {
  if (!value) return '—'
  const text = String(value).slice(0, 10)
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text)
  if (match) return `${match[3]}/${match[2]}/${match[1]}`
  return text
}

export function firstError(value) {
  if (!value) return ''
  return Array.isArray(value) ? value[0] : String(value)
}
