'use client'

import ProjectLink from './ProjectLink.jsx'

import { colorForId } from '../../lib/analytics.js'

export default function Backlog({ data }) {
  if (!data) return null
  const { ideas, types } = data

  return (
    <section className="card widget">
      <div className="widget-header">
        <h3 className="widget-title">Backlog &amp; Ideas</h3>
        <span className="widget-count">{ideas.length}</span>
      </div>
      {ideas.length === 0 ? (
        <div className="empty-state"><p>No ideas captured yet.</p></div>
      ) : (
        <>
          <div className="type-chips">
            {Object.entries(types).map(([type, count]) => (
              <span key={type} className="chip">{type} · {count}</span>
            ))}
          </div>
          <ul className="list list-scroll">
            {ideas.map(p => (
              <li key={p.id} className="list-item">
                <span className="dot" style={{ background: colorForId(p.id) }} />
                <ProjectLink project={p} className="list-link">
                  {p.title}
                </ProjectLink>
                {p.type && <span className="list-tag">{p.type}</span>}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}