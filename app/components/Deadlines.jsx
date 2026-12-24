'use client'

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
              <a href={p.url} target="_blank" rel="noreferrer" className="list-link">
                {p.title}
              </a>
              <span className="list-date">{formatShort(p.deadline)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}