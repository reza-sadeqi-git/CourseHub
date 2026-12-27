import { useState } from 'react'

export default function Syllabus({ syllabus }) {
  const [openIds, setOpenIds] = useState([])
  const sections = Array.isArray(syllabus) ? syllabus.filter(Boolean) : []
  if (sections.length === 0) return <p className="cd-muted">No syllabus is available yet.</p>

  return (
    <div className="accordion">
      {sections.map((section, index) => {
        const id = section.id ?? String(index)
        const isOpen = openIds.includes(id)
        const sessions = Array.isArray(section.sessions) ? section.sessions.filter(Boolean) : []
        return (
          <div className="accordion-item" key={id}>
            <h3 className="accordion-header">
              <button
                type="button"
                id={`${id}-button`}
                className={`accordion-button${isOpen ? '' : ' collapsed'}`}
                aria-expanded={isOpen}
                aria-controls={`${id}-panel`}
                onClick={() =>
                  setOpenIds((ids) => (isOpen ? ids.filter((i) => i !== id) : [...ids, id]))
                }
              >
                {section.title ?? 'Untitled section'}
              </button>
            </h3>
            <div
              id={`${id}-panel`}
              role="region"
              aria-labelledby={`${id}-button`}
              className={`cd-panel${isOpen ? ' cd-open' : ''}`}
            >
              <div>
                <ul className="list-group list-group-flush">
                  {sessions.length === 0 && (
                    <li className="list-group-item cd-muted">No sessions listed.</li>
                  )}
                  {sessions.map((session, i) => (
                    <li
                      className="list-group-item d-flex justify-content-between gap-3"
                      key={session.id ?? i}
                    >
                      <span>{session.title ?? 'Untitled session'}</span>
                      {session.duration && <span className="cd-muted">{session.duration}</span>}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
