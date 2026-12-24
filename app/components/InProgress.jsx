'use client'

import ProjectLink from './ProjectLink.jsx'

import { colorForId } from '../../lib/analytics.js'
import { daysInclusive } from '../../lib/dates.js'

export default function InProgress({ data }) {
  if (!data) return null
  const { inProgress, refinement, all, totalDays } = data

  return (
    <section className="card widget">
      <div className="widget-header">
        <h3 className="widget-title">In progress</h3>
        <span className="widget-count">{all.length}</span>
      </div>
      {all.length === 0 ? (
        <div className="empty-state"><p>No active projects.</p></div>
      ) : (
        <>
          <div className="widget-stats">
            <div className="stat">
              <div className="stat-value">{inProgress.length}</div>
              <div className="stat-label">In work</div>
            </div>
            <div className="stat">
              <div className="stat-value">{refinement.length}</div>
              <div className="stat-label">Refinement</div>
            </div>
            <div className="stat">
              <div className="stat-value">{totalDays}</div>
              <div className="stat-label">Days total</div>
            </div>
          </div>
          <ul className="list list-scroll">
            {all.map(p => {
              const end = p.dateEnd && p.dateEnd >= p.dateStart ? p.dateEnd : p.dateStart
              const dur = daysInclusive(p.dateStart, end)
              return (
                <li key={p.id} className="list-item">
                  <span className="dot" style={{ background: colorForId(p.id) }} />
                  <ProjectLink project={p} className="list-link">
                    {p.title}
                  </ProjectLink>
                  {dur > 0 && <span className="list-date">{dur}d</span>}
                </li>
              )
            })}
          </ul>
        </>
      )}
    </section>
  )
}