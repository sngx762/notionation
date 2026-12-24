'use client'

import { formatShort } from '../../lib/dates.js'

export default function Streak({ streak }) {
  if (!streak) return null
  const { current, longest, activeThisMonth, last7 } = streak

  return (
    <section className="card streak-card">
      <div className="streak-label">🔥 WORK STREAK</div>
      <div className="streak-main">
        <div className="streak-number">{current}</div>
        <div className="streak-unit">{current === 1 ? 'day' : 'days'}</div>
      </div>
      <div className="streak-meta">
        <span>Longest: <strong>{longest}</strong></span>
        <span>Active this month: <strong>{activeThisMonth}</strong></span>
      </div>
      <div className="streak-days">
        {last7.map(d => (
          <div key={d.date} className="streak-day">
            <div className={`streak-cell ${d.active ? 'on' : 'off'}`} />
            <div className="streak-day-label">{formatShort(d.date).split(' ')[1]}</div>
          </div>
        ))}
      </div>
      <p className="muted small" style={{ margin: 0 }}>
        Approximate — calculated from project date ranges, not a daily log.
      </p>
    </section>
  )
}