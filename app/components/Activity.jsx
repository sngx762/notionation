'use client'

import { useState } from 'react'
import { computeActivity } from '../../lib/analytics.js'
import { formatShort, getTodayInTashkent } from '../../lib/dates.js'

export default function Activity({ projects }) {
  const [period, setPeriod] = useState(7)
  const today = getTodayInTashkent()
  const data = computeActivity(projects, today, period)
  const maxVal = Math.max(1, ...data.days.map(d =>
    Math.max(d.started, d.completed, d.active)))

  return (
    <section className="card widget">
      <div className="widget-header">
        <h3 className="widget-title">Activity</h3>
        <div className="toggle">
          <button
            className={`toggle-btn ${period === 7 ? 'active' : ''}`}
            onClick={() => setPeriod(7)}
          >7d</button>
          <button
            className={`toggle-btn ${period === 30 ? 'active' : ''}`}
            onClick={() => setPeriod(30)}
          >30d</button>
        </div>
      </div>
      <div className="activity-stats">
        <div className="stat">
          <div className="stat-value">{data.totals.started}</div>
          <div className="stat-label">Started</div>
        </div>
        <div className="stat">
          <div className="stat-value">{data.totals.completed}</div>
          <div className="stat-label">Completed</div>
        </div>
        <div className="stat">
          <div className="stat-value">{data.totals.activeDays}</div>
          <div className="stat-label">Active days</div>
        </div>
      </div>
      <div className="activity-chart">
        {data.days.map(d => (
          <div
            key={d.date}
            className="activity-col"
            title={`${d.date} — started ${d.started}, completed ${d.completed}, active ${d.active}`}
          >
            <div className="activity-bars">
              <div className="activity-bar started" style={{ height: `${(d.started / maxVal) * 100}%` }} />
              <div className="activity-bar completed" style={{ height: `${(d.completed / maxVal) * 100}%` }} />
              <div className="activity-bar active" style={{ height: `${(d.active / maxVal) * 100}%` }} />
            </div>
            {period === 7 && (
              <div className="activity-label">{formatShort(d.date).split(' ')[1]}</div>
            )}
          </div>
        ))}
      </div>
      <div className="activity-legend">
        <span><i className="lg started" /> Started</span>
        <span><i className="lg completed" /> Completed</span>
        <span><i className="lg active" /> Active</span>
      </div>
    </section>
  )
}