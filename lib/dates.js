// Date utilities. All dates are 'YYYY-MM-DD' strings.
const TZ = 'Asia/Tashkent'

export function getTodayInTashkent() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(new Date())
  const y = parts.find(p => p.type === 'year').value
  const m = parts.find(p => p.type === 'month').value
  const d = parts.find(p => p.type === 'day').value
  return `${y}-${m}-${d}`
}

export function parseDate(str) {
  const [y, m, d] = str.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d))
}

export function formatISO(date) {
  return date.toISOString().slice(0, 10)
}

export function addDays(dateStr, n) {
  const d = parseDate(dateStr)
  d.setUTCDate(d.getUTCDate() + n)
  return formatISO(d)
}

export function diffDays(a, b) {
  return Math.round((parseDate(a) - parseDate(b)) / 86400000)
}

export function daysInclusive(start, end) {
  if (!start || !end) return 0
  return diffDays(end, start) + 1
}

export function formatShort(dateStr) {
  if (!dateStr) return ''
  return parseDate(dateStr).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', timeZone: 'UTC'
  })
}

export function formatReadable(dateStr) {
  if (!dateStr) return ''
  return parseDate(dateStr).toLocaleDateString('en-US', {
    weekday: 'long', month: 'short', day: 'numeric', timeZone: 'UTC'
  })
}

export function formatMonthYear(year, month) {
  return new Date(Date.UTC(year, month - 1, 1))
    .toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' })
}

// Returns array of weeks; each week is 7 date strings, Monday-first.
export function getMonthGrid(year, month) {
  const first = new Date(Date.UTC(year, month - 1, 1))
  const last = new Date(Date.UTC(year, month, 0))
  const firstDow = first.getUTCDay() // 0=Sun..6=Sat
  const offset = firstDow === 0 ? 6 : firstDow - 1
  const cursor = new Date(first)
  cursor.setUTCDate(cursor.getUTCDate() - offset)

  const weeks = []
  while (cursor <= last) {
    const week = []
    for (let i = 0; i < 7; i++) {
      week.push(formatISO(cursor))
      cursor.setUTCDate(cursor.getUTCDate() + 1)
    }
    weeks.push(week)
  }
  return weeks
}

export function getGreeting() {
  const hour = Number(new Intl.DateTimeFormat('en-US', {
    timeZone: TZ, hour: 'numeric', hour12: false
  }).format(new Date()))
  if (hour >= 5 && hour < 12) return 'Good morning'
  if (hour >= 12 && hour < 17) return 'Good afternoon'
  if (hour >= 17 && hour < 22) return 'Good evening'
  return 'Good night'
}