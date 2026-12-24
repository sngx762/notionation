'use client'

import ProjectLink from './ProjectLink.jsx'

import { colorForId } from '../../lib/analytics.js'
import { formatShort } from '../../lib/dates.js'

export default function Deadlines({ deadlines }) {
  return (
    <section className="card widget">
      <div className="widget-header">
        <h3 className="widget-title">Deadlines</h3>
        <span className="widget-count">{deadlines.length}</span>
      </div>
      {deadlines.length === 0 ? (
        <div className="empty-state">
          <p>No deadlines configured.</p>
          <p className="muted small">
            The database has no dedicated Deadline field. Completion dates are
            not treated as deadlines.
          </p>
        </div>
      ) : (
        <ul className="list list-scroll">
          {deadlines.map(p => (
            <li key={p.id} className="list-item">
              <span className="dot" style={{ background: colorForId(p.id) }} />
              <ProjectLink project={p} className="list-link">
                {p.title}
              </ProjectLink>
              <span className="list-date">{formatShort(p.deadline)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}