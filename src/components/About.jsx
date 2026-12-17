import { lazy, useRef, useState } from 'react'
import { useEnv } from '../lib/env'
import { useReveal, useSectionProgress } from '../lib/hooks'
import LazyCanvas from './three/LazyCanvas'

const AboutScene = lazy(() => import('./three/AboutScene'))

const topics = [
  { label: 'Video Editing', caption: 'Rhythm, pacing and sound — every cut serves the story.' },
  { label: 'Motion Graphics', caption: 'Type, shape and motion choreographed to the beat.' },
  { label: '3D Modelling', caption: 'Worlds, products and ideas built from the ground up.' },
  { label: 'Visual Effects', caption: 'Invisible craft that makes the impossible believable.' },
  { label: 'Storytelling', caption: 'Ideas shaped into films people remember.' },
]

export default function About() {
  const { webgl, tier, reduced } = useEnv()
  const ref = useRef(null)
  const stageRef = useRef(null)
  const [active, setActive] = useState(0)
  const progress = useSectionProgress(stageRef, 'pass')
  useReveal(ref, { reduced })

  return (
    <section id="about" className="section about" ref={ref} aria-labelledby="about-title">
      <div className="about__grid">
        <div className="about__copy">
          <span className="eyebrow" data-reveal>
            <i /> <b>01</b> About
          </span>
          <h2 id="about-title" className="h2" data-reveal data-reveal-delay="0.08">
            Turning Ideas Into <em>Visual Experiences.</em>
          </h2>
          <p className="lead" data-reveal data-reveal-delay="0.16">
            I’m Raushan Chaudhary, a multimedia designer and video editor with 5+ years of creative experience. I work across video editing, motion graphics, 3D CGI, VFX and digital storytelling, transforming ideas into visually engaging experiences.
          </p>
          <div className="about__caption" aria-live="polite" data-reveal data-reveal-delay="0.2">
            <small>{topics[active].label}</small>
            {topics[active].caption}
          </div>
          <ul className="about__stats" data-reveal data-reveal-delay="0.24">
            <li>
              <b>5+</b>
              <span>Years of creative experience</span>
            </li>
            <li>
              <b>07</b>
              <span>Categories of work</span>
            </li>
            <li>
              <b>3D</b>
              <span>Edit · Motion · CGI · VFX</span>
            </li>
          </ul>
        </div>

        <div className="about__stage" ref={stageRef} data-reveal data-reveal-delay="0.1">
          {webgl ? (
            <LazyCanvas tier={tier} camera={{ fov: 34, near: 0.1, far: 80, position: [0, 0.3, 10.2] }} fallback={<div className="stage-fallback"><i /></div>}>
              <AboutScene tier={tier} reduced={reduced} active={active} onSelect={setActive} scrollRef={progress} />
            </LazyCanvas>
          ) : (
            <div className="stage-fallback">
              <i />
            </div>
          )}
          <div className="about__chips" role="tablist" aria-label="Disciplines">
            {topics.map((t, i) => (
              <button key={t.label} role="tab" aria-selected={active === i} className={active === i ? 'is-active' : ''} onClick={() => setActive(i)}>
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
