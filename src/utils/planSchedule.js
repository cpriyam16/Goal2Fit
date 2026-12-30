export function needsNewSchedule(previous, next) {
  return ['type', 'days', 'equipment', 'weeks'].some((field) => previous[field] !== next[field])
}

export function todayInPlan(start, weeks, now = new Date()) {
  const week = currentPlanWeek(start, weeks, now)
  if (localDate(weekStart(start, week)) !== mondayOfWeek(now)) return null
  return { week, weekday: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][now.getDay()] }
}

export function mondayOfWeek(date = new Date()) {
  const day = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  day.setDate(day.getDate() - (day.getDay() + 6) % 7)
  return localDate(day)
}

function localDate(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export function weekStart(start, week) {
  const [year, month, day] = start.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  date.setDate(date.getDate() + week * 7)
  return date
}

export function currentPlanWeek(start, weeks, now = new Date()) {
  const [year, month, day] = start.split('-').map(Number)
  const begin = Date.UTC(year, month - 1, day)
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
  return Math.max(0, Math.min(weeks - 1, Math.floor((today - begin) / (7 * 86400000))))
}

export function weekLabel(start, week) {
  const from = weekStart(start, week)
  const to = weekStart(start, week)
  to.setDate(to.getDate() + 6)
  const format = (date) => date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
  return `${format(from)} – ${format(to)}`
}

export function migrateLegacyChecklist(completed, legacyWeek, today = new Date()) {
  const [year, month, day] = String(legacyWeek || '').split('-').map(Number)
  const normalized = year && month && day ? `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}` : ''
  if (normalized !== mondayOfWeek(today)) return {}
  return Object.fromEntries(Object.entries(completed || {}).map(([key, value]) => [`0:${key}`, value]))
}
