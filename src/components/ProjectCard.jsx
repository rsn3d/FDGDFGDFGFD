import { Play } from 'lucide-react'
import { categoryOf } from '../data/projects'
import { asset, useAssetExists } from '../lib/assets'
import MediaPlaceholder from './MediaPlaceholder'

/** Flat card used by the "Grid" view of the portfolio (accessible / reduced-motion / no-WebGL alternative). */
export default function ProjectCard({ project, onOpen }) {
  const cat = categoryOf(project)
  const thumb = project.thumbnail || project.image
  const exists = useAssetExists(thumb)
  return (
    <button className="pcard" onClick={() => onOpen(project)} aria-label={`Open ${project.title}`}>
      <div className="pcard__media">
        {exists ? <img src={asset(thumb)} alt="" loading="lazy" decoding="async" /> : <MediaPlaceholder project={project} />}
        <span className="pcard__play">
          <Play size={18} fill="currentColor" strokeWidth={0} />
        </span>
      </div>
      <div className="pcard__meta">
        <span className="pcard__cat">
          {cat.index} — {cat.label}
        </span>
        <h3 className="pcard__title">{project.title}</h3>
        <p className="pcard__desc">{project.description}</p>
        <div className="chips">
          {project.software.map((s) => (
            <span className="chip" key={s}>
              {s}
            </span>
          ))}
        </div>
      </div>
    </button>
  )
}
