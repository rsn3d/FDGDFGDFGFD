import { categoryOf, expectedFile, kindOf, projectIndex } from '../data/projects'

/**
 * The elegant stand-in shown whenever a video / image has not been added yet
 * (or failed to load). It tells you exactly which file the slot is waiting for.
 */
export default function MediaPlaceholder({ project, message, className = '' }) {
  const cat = categoryOf(project)
  const file = (expectedFile(project) || '').replace(/^\//, '')
  const kind = kindOf(project)
  const tone = (parseInt(cat.index, 10) + Math.max(0, projectIndex(project))) % 3
  return (
    <div className={`mediaph is-${tone} ${className}`} role="img" aria-label={`${project.title} — placeholder`}>
      <i className="mediaph__corner mediaph__corner--tl" />
      <i className="mediaph__corner mediaph__corner--tr" />
      <i className="mediaph__corner mediaph__corner--bl" />
      <i className="mediaph__corner mediaph__corner--br" />
      <span className="mediaph__num" aria-hidden="true">{cat.index}</span>
      <span className="mediaph__rec">REC</span>
      <div className="mediaph__center">
        <span className="mediaph__play">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M7 4.5v15l13-7.5z" />
          </svg>
        </span>
        <span className="mediaph__hint">{message || `Add your ${kind === 'image' ? 'image' : 'video'} · ${file}`}</span>
      </div>
      <div className="mediaph__label">
        <small>
          {cat.index} — {cat.label}
        </small>
        <strong>{project.title}</strong>
      </div>
    </div>
  )
}
