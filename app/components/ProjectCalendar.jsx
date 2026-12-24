'use client'

import ProjectLink from './ProjectLink.jsx'

import { useMemo, useState } from 'react'
import { colorForId } from '../../lib/analytics.js'
import {
  getMonthGrid, formatMonthYear, formatShort,
  getTodayInTashkent, daysInclusive
} from '../../lib/dates.js'

const STATUS_FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'in_progress', label: 'In work' },
  { value: 'refinement', label: 'Refinement' },
  { value: 'idea', label: 'Idea' },
  { value: 'done', label: 'Done' },
  { value: 'abandoned', label: 'Abandoned' }
]

function dayDiff(a, b) {
  const da = new Date(a + 'T00:00:00Z')
  const db = new Date(b + 'T00:00:00Z')
  return Math.round((db - da) / 86400000)
}

export default function ProjectCalendar({ projects }) {
  const today = getTodayInTashkent()
  const [initY, initM] = today.split('-').map(Number)
  const [viewYear, setViewYear] = useState(initY)
  const [viewMonth, setViewMonth] = useState(initM)
  const [statusFilter, setStatusFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')

  const types = useMemo(() => {
    const s = new Set()
    for (const p of projects) if (p.type) s.add(p.type)
    return [...s].sort()
  }, [projects])

  const withRange = useMemo(() => {
    return projects
      .filter(p => {
        if (!p.dateStart) return false
        if (statusFilter !== 'all' && p.status !== statusFilter) return false
        if (typeFilter !== 'all' && p.type !== typeFilter) return false
        return true
      })
      .map(p => ({
        ...p,
        rangeStart: p.dateStart,
        rangeEnd: p.dateEnd && p.dateEnd >= p.dateStart ? p.dateEnd : p.dateStart
      }))
      .sort((a, b) => a.rangeStart.localeCompare(b.rangeStart))
  }, [projects, statusFilter, typeFilter])

  const weeks = useMemo(() => getMonthGrid(viewYear, viewMonth), [viewYear, viewMonth])

  function prev() {
    if (viewMonth === 1) { setViewMonth(12); setViewYear(y => y - 1) }
    else setViewMonth(m => m - 1)
  }
  function next() {
    if (viewMonth === 12) { setViewMonth(1); setViewYear(y => y + 1) }
    else setViewMonth(m => m + 1)
  }
  function goToday() {
    const [y, m] = today.split('-').map(Number)
    setViewYear(y); setViewMonth(m)
  }

  return (
    <section className="card calendar-card">
      <div className="calendar-header">
        <h2 className="section-title">Project Calendar</h2>
        <div className="calendar-controls">
          <button className="btn" onClick={prev}>‹</button>
          <div className="calendar-month">{formatMonthYear(viewYear, viewMonth)}</div>
          <button className="btn" onClick={next}>›</button>
          <button className="btn" onClick={goToday}>Today</button>
        </div>
      </div>

      <div className="calendar-filters">
        <div className="filter-group">
          <span className="filter-label">Status</span>
          {STATUS_FILTERS.map(s => (
            <button
              key={s.value}
              className={`chip-btn ${statusFilter === s.value ? 'active' : ''}`}
              onClick={() => setStatusFilter(s.value)}
            >{s.label}</button>
          ))}
        </div>
        {types.length > 0 && (
          <div className="filter-group">
            <span className="filter-label">Type</span>
            <button
              className={`chip-btn ${typeFilter === 'all' ? 'active' : ''}`}
              onClick={() => setTypeFilter('all')}
            >All</button>
            {types.map(t => (
              <button
                key={t}
                className={`chip-btn ${typeFilter === t ? 'active' : ''}`}
                onClick={() => setTypeFilter(t)}
              >{t}</button>
            ))}
          </div>
        )}
      </div>

      <div className="calendar-grid">
        <div className="calendar-dow-row">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => (
            <div key={d} className="calendar-dow">{d}</div>
          ))}
        </div>
        {weeks.map((week, wi) => (
          <CalendarWeek
            key={wi}
            week={week}
            projects={withRange}
            today={today}
            viewYear={viewYear}
            viewMonth={viewMonth}
          />
        ))}
      </div>

      <CalendarLegend projects={withRange} />
    </section>
  )
}

function CalendarWeek({ week, projects, today, viewYear, viewMonth }) {
  const weekStart = week[0]
  const weekEnd = week[6]

  const overlapping = projects.filter(p =>
    p.rangeStart <= weekEnd && p.rangeEnd >= weekStart)

  const lanes = []
  const placed = overlapping.map(p => {
    let startCol = 0, endCol = 6
    if (p.rangeStart > weekStart) startCol = dayDiff(weekStart, p.rangeStart)
    if (p.rangeEnd < weekEnd) endCol = dayDiff(weekStart, p.rangeEnd)

    let lane = 0
    while (true) {
      if (!lanes[lane]) lanes[lane] = []
      const conflict = lanes[lane].some(seg =>
        !(endCol < seg.startCol || startCol > seg.endCol))
      if (!conflict) {
        lanes[lane].push({ startCol, endCol })
        return { ...p, startCol, endCol, lane }
      }
      lane++
    }
  })

  const laneCount = Math.max(1, lanes.length)
  const monthPrefix = `${viewYear}-${String(viewMonth).padStart(2, '0')}`

  return (
    <div className="calendar-week">
      <div
        className="calendar-week-grid"
        style={{ gridTemplateRows: `auto repeat(${laneCount}, 22px)` }}
      >
        {week.map((day, i) => {
          const isToday = day === today
          const isCurrentMonth = day.startsWith(monthPrefix)
          return (
            <div
              key={day}
              className={`calendar-day-cell ${isToday ? 'today' : ''} ${!isCurrentMonth ? 'other-month' : ''}`}
              style={{ gridColumn: i + 1, gridRow: 1 }}
            >
              <span className="day-num">{Number(day.slice(8))}</span>
            </div>
          )
        })}
        {placed.map(p => {
          const continuesLeft = p.rangeStart < weekStart
          const continuesRight = p.rangeEnd > weekEnd
          const dur = daysInclusive(p.rangeStart, p.rangeEnd)
          return (
            <ProjectLink
              key={p.id}
              className={`project-bar ${continuesLeft ? 'continues-left' : ''} ${continuesRight ? 'continues-right' : ''}`}
              project={p}
              style={{
                gridColumn: `${p.startCol + 1} / ${p.endCol + 2}`,
                gridRow: p.lane + 2,
                background: colorForId(p.id)
              }}
              title={`${p.title} · ${p.statusRaw || p.status}\n${formatShort(p.rangeStart)} – ${formatShort(p.rangeEnd)} · ${dur}d`}
            >
              <span className="project-bar-title">{p.title}</span>
            </ProjectLink>
          )
        })}
      </div>
    </div>
  )
}

function CalendarLegend({ projects }) {
  const unique = []
  const seen = new Set()
  for (const p of projects) {
    if (seen.has(p.id)) continue
    seen.add(p.id)
    unique.push(p)
  }
  if (unique.length === 0) return null
  return (
    <div className="calendar-legend">
      {unique.slice(0, 20).map(p => (
        <div key={p.id} className="legend-item">
          <span className="legend-swatch" style={{ background: colorForId(p.id) }} />
          <span className="legend-label">{p.title}</span>
        </div>
      ))}
    </div>
  )
}