import { addDays, diffDays, daysInclusive } from './dates.js'

export function colorForId(id) {
  const palette = [
    '#5B8DEF', '#8B5CF6', '#EC4899', '#F59E0B', '#10B981',
    '#06B6D4', '#F97316', '#84CC16', '#6366F1', '#EF4444',
    '#14B8A6', '#A855F7', '#D946EF', '#EAB308', '#22C55E'
  ]
  let hash = 0
  for (let i = 0; i < id.length; i++) {
    hash = ((hash << 5) - hash) + id.charCodeAt(i)
    hash |= 0
  }
  return palette[Math.abs(hash) % palette.length]
}

function rangeEnd(p) {
  return p.dateEnd && p.dateEnd >= p.dateStart ? p.dateEnd : p.dateStart
}

export function computeStreak(projects, today) {
  const active = new Set()
  for (const p of projects) {
    if (!p.dateStart) continue
    const end = rangeEnd(p)
    const cap = end < today ? end : today
    let d = p.dateStart
    while (d <= cap) {
      active.add(d)
      d = addDays(d, 1)
    }
  }

  let current = 0
  let cursor = today
  while (active.has(cursor)) { current++; cursor = addDays(cursor, -1) }
  if (current === 0) {
    let y = addDays(today, -1)
    if (active.has(y)) {
      while (active.has(y)) { current++; y = addDays(y, -1) }
    }
  }

  const sorted = [...active].sort()
  let longest = 0, run = 0, prev = null
  for (const d of sorted) {
    if (prev && diffDays(d, prev) === 1) run++
    else run = 1
    if (run > longest) longest = run
    prev = d
  }

  const monthPrefix = today.slice(0, 7)
  const activeThisMonth = sorted.filter(d => d.startsWith(monthPrefix)).length

  const last7 = []
  for (let i = 6; i >= 0; i--) {
    const d = addDays(today, -i)
    last7.push({ date: d, active: active.has(d) })
  }

  return { current, longest, activeThisMonth, last7 }
}

export function computeTodayProjects(projects, today) {
  const scheduled = []
  const unscheduled = []
  for (const p of projects) {
    if (p.status !== 'in_progress' && p.status !== 'refinement') continue
    if (!p.dateStart) { unscheduled.push(p); continue }
    if (today >= p.dateStart && today <= rangeEnd(p)) scheduled.push(p)
  }
  const byTitle = (a, b) => a.title.localeCompare(b.title)
  scheduled.sort(byTitle)
  unscheduled.sort(byTitle)
  return { scheduled, unscheduled }
}

export function computeInProgress(projects) {
  const inProgress = projects.filter(p => p.status === 'in_progress')
  const refinement = projects.filter(p => p.status === 'refinement')
  const all = [...inProgress, ...refinement]
  let totalDays = 0
  for (const p of all) {
    if (p.dateStart) totalDays += daysInclusive(p.dateStart, rangeEnd(p))
  }
  return { inProgress, refinement, all, totalDays }
}

export function computeBacklog(projects) {
  const ideas = projects.filter(p => p.status === 'idea')
  const types = {}
  for (const p of ideas) {
    const t = p.type || 'other'
    types[t] = (types[t] || 0) + 1
  }
  return { ideas, types }
}

export function computeDeadlines(projects) {
  return projects
    .filter(p => p.deadline)
    .sort((a, b) => a.deadline.localeCompare(b.deadline))
}

export function computeActivity(projects, today, days) {
  const start = addDays(today, -(days - 1))
  const buckets = {}
  for (let i = 0; i < days; i++) {
    buckets[addDays(start, i)] = { started: 0, completed: 0, active: 0 }
  }

  for (const p of projects) {
    if (p.dateStart && buckets[p.dateStart]) buckets[p.dateStart].started++
    if (p.status === 'done') {
      const cd = p.dateEnd || p.deadline
      if (cd && buckets[cd]) buckets[cd].completed++
    }
    if (p.dateStart) {
      const end = rangeEnd(p)
      for (const d of Object.keys(buckets)) {
        if (d >= p.dateStart && d <= end && d <= today) buckets[d].active++
      }
    }
  }

  const dayList = Object.keys(buckets).sort().map(d => ({ date: d, ...buckets[d] }))
  const totals = {
    started: dayList.reduce((s, d) => s + d.started, 0),
    completed: dayList.reduce((s, d) => s + d.completed, 0),
    active: dayList.reduce((s, d) => s + d.active, 0),
    activeDays: dayList.filter(d => d.active > 0).length
  }
  return { days: dayList, totals }
}