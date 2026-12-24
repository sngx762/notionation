'use client'

import ProjectLink from './ProjectLink.jsx'

import { colorForId } from '../../lib/analytics.js'
import { formatShort, daysInclusive } from '../../lib/dates.js'

export default function TodayProjects({ data }) {
  if (!data) return null
  const { scheduled, unscheduled } = data

  if (scheduled.length === 0 && unscheduled.length === 0) {
    return (
      <section className="section">
        <h2 className="section-title">Today's projects</h2>
        <div className="card empty">
          <p>No active projects scheduled for today.</p>
        </div>
      </section>
    )
  }

  return (
    <section className="section">
      <h2 className="section-title">Project focus</h2>
      <div className="project-grid">
        {[...scheduled, ...unscheduled].map(p => <ProjectCard key={p.id} project={p} />)}
      </div>
    </section>
  )
}

function ProjectCard({ project }) {
  const color = colorForId(project.id)
  const end = project.dateEnd && project.dateEnd >= project.dateStart
    ? project.dateEnd : project.dateStart
  const duration = daysInclusive(project.dateStart, end)

  return (
    <ProjectLink
      className="project-card card"
      project={project}
    >
      <div className="project-card-top">
        <span className="project-color-dot" style={{ background: color }} />
        <span className="project-title">{project.title}</span>
      </div>
      <div className="project-meta">
        <span className="badge">{project.statusRaw || project.status}</span>
        {project.type && <span className="badge badge-muted">{project.type}</span>}
      </div>
      {project.dateStart ? (
        <div className="project-dates">
          {formatShort(project.dateStart)} – {project.dateEnd ? formatShort(project.dateEnd) : '…'}
          {duration > 0 && <span className="muted"> · {duration}d</span>}
        </div>
      ) : <div className="project-dates">Unscheduled</div>}
    </ProjectLink>
  )
}