import { lazy, useRef, useState } from 'react'
import { skillGroups } from '../data/skills'
import { useEnv } from '../lib/env'
import { useReveal } from '../lib/hooks'
import LazyCanvas from './three/LazyCanvas'

const SkillsScene = lazy(() => import('./three/SkillsScene'))

export default function Skills3D() {
  const { webgl, tier, reduced } = useEnv()
  const ref = useRef(null)
  const [active, setActive] = useState(0)
  const group = skillGroups[active]
  useReveal(ref, { reduced })

  return (
    <section id="skills" className="section skills" ref={ref} aria-labelledby="skills-title">
      <div className="sec-head">
        <span className="eyebrow" data-reveal>
          <i /> <b>04</b> Creative skills
        </span>
        <h2 id="skills-title" className="h2" data-reveal data-reveal-delay="0.08">
          Tools in <em>five dimensions.</em>
        </h2>
      </div>

      <div className="skills__grid">
        <div className="skills__stage" data-reveal data-reveal-delay="0.1">
          {webgl ? (
            <LazyCanvas tier={tier} camera={{ fov: 34, near: 0.1, far: 80, position: [0, 0.9, 9.2] }} fallback={<div className="stage-fallback"><i /></div>}>
              <SkillsScene tier={tier} reduced={reduced} active={active} onSelect={setActive} />
            </LazyCanvas>
          ) : (
            <div className="stage-fallback">
              <i />
            </div>
          )}
        </div>

        <div className="skills__panel" data-reveal data-reveal-delay="0.18">
          <div className="skills__tabs" role="tablist" aria-label="Skill groups">
            {skillGroups.map((g, i) => (
              <button key={g.id} role="tab" aria-selected={active === i} className={`skills__tab ${active === i ? 'is-active' : ''}`} onClick={() => setActive(i)}>
                <b>0{i + 1}</b>
                <span>{g.label}</span>
              </button>
            ))}
          </div>
          <div className="skills__detail" aria-live="polite">
            <p className="skills__blurb">{group.blurb}</p>
            <ul className="skills__list">
              {group.skills.map((s) => (
                <li key={s.name}>
                  <strong>{s.name}</strong>
                  <span>{s.note}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
