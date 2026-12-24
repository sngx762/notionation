'use client'

import { formatShort } from '../../lib/dates.js'

export default function Streak({ streak }) {
  if (!streak) return null
  const { current, longest, activeThisMonth, last7 } = streak

  return (
    <section className="card streak-card" aria-label="Activity based on scheduled dates">
      <div>
        <div className="streak-label">Current streak</div>
        <strong>{current}</strong> {current === 1 ? 'day' : 'days'}
      </div>
      <div>
        <div className="streak-label">Longest streak</div>
        <strong>{longest}</strong> {longest === 1 ? 'day' : 'days'}
      </div>
      <div>
        <div className="streak-label">This month</div>
        <strong>{activeThisMonth}</strong> {activeThisMonth === 1 ? 'day' : 'days'}
      </div>
      <div className="streak-week">
        <div className="streak-label">Last 7 days · scheduled activity</div>
        <div className="streak-days">
          {last7.map(d => (
            <span key={d.date} className={d.active ? 'on' : ''} title={formatShort(d.date)}>
              {formatShort(d.date).split(' ')[1]}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
