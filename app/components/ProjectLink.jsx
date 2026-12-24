import { useRef } from 'react'
import { formatShort } from '../../lib/dates.js'

export default function ProjectLink({ project, children, ...props }) {
  const dialog = useRef(null)
  if (project.url) {
    return <a {...props} href={project.url} target="_blank" rel="noreferrer">{children}</a>
  }

  return (
    <>
      <button type="button" {...props} aria-haspopup="dialog" onClick={() => dialog.current.showModal()}>
        {children}
      </button>
      <dialog className="demo-detail" ref={dialog} aria-label={project.title}>
        <span className="badge">{project.statusRaw} · {project.type}</span>
        <h2>{project.title}</h2>
        <p>{project.notes}</p>
        {project.deadline && <p>Due {formatShort(project.deadline)}</p>}
        <form method="dialog"><button className="btn">Close</button></form>
      </dialog>
    </>
  )
}
