import { lazy, useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Box, ChevronLeft, ChevronRight, LayoutGrid, Play } from 'lucide-react'
import { categories, categoryOf, projects } from '../data/projects'
import { useEnv } from '../lib/env'
import { useReveal } from '../lib/hooks'
import { ScrollTrigger, scrollToY } from '../lib/scroll'
import ProjectCard from './ProjectCard'
import LazyCanvas from './three/LazyCanvas'

const GalleryScene = lazy(() => import('./three/GalleryScene'))

const STEP_VH = 62 // how much scrolling it takes to travel from one screen to the next

function ViewToggle({ view, setView, webgl }) {
  if (!webgl) return null
  return (
    <div className="view-toggle" role="group" aria-label="Portfolio view">
      <button className={view === '3d' ? 'is-active' : ''} onClick={() => setView('3d')} aria-pressed={view === '3d'}>
        <Box size={14} strokeWidth={1.6} /> <span>3D gallery</span>
      </button>
      <button className={view === 'grid' ? 'is-active' : ''} onClick={() => setView('grid')} aria-pressed={view === 'grid'}>
        <LayoutGrid size={14} strokeWidth={1.6} /> <span>Grid</span>
      </button>
    </div>
  )
}

export default function Portfolio3D({ onOpen }) {
  const { webgl, tier, reduced } = useEnv()
  const [view, setView] = useState(webgl && !reduced ? '3d' : 'grid')
  const [active, setActive] = useState(0)
  const [hover, setHoverState] = useState(-1)
  const rootRef = useRef(null)
  const trackRef = useRef(null)
  const progressRef = useRef({ p: 0 })
  const hoverRef = useRef({ i: -1 })
  const n = projects.length

  useReveal(rootRef, { reduced, deps: [view] })

  const setHover = useCallback((i) => {
    hoverRef.current.i = i
    setHoverState(i)
  }, [])

  // scroll -> camera progress
  useEffect(() => {
    if (view !== '3d') return undefined
    const el = trackRef.current
    const st = ScrollTrigger.create({
      trigger: el,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        progressRef.current.p = self.progress
        const idx = Math.round(self.progress * (n - 1))
        setActive((a) => (a === idx ? a : idx))
      },
    })
    progressRef.current.p = st.progress
    return () => st.kill()
  }, [view, n])

  useEffect(() => {
    const id = requestAnimationFrame(() => ScrollTrigger.refresh())
    return () => cancelAnimationFrame(id)
  }, [view])

  const jumpTo = useCallback(
    (i) => {
      const el = trackRef.current
      if (!el) return
      const top = el.getBoundingClientRect().top + window.scrollY
      const range = el.offsetHeight - window.innerHeight
      scrollToY(top + (Math.max(0, Math.min(n - 1, i)) / (n - 1)) * range + 2, { duration: 1.4 })
    },
    [n],
  )

  const shown = projects[hover >= 0 ? hover : active]
  const shownCat = categoryOf(shown)

  return (
    <section id="work" className="work" ref={rootRef} aria-labelledby="work-title">
      <div className="work__intro">
        <div className="work__intro-copy">
          <span className="eyebrow" data-reveal>
            <i /> <b>02</b> Selected projects
          </span>
          <h2 id="work-title" className="h2" data-reveal data-reveal-delay="0.08">
            The <em>Gallery.</em>
            <br />
            Seven disciplines.
          </h2>
        </div>
        <div data-reveal data-reveal-delay="0.16">
          <ViewToggle view={view} setView={setView} webgl={webgl} />
        </div>
      </div>

      {view === '3d' ? (
        <div className="work__track" ref={trackRef} style={{ height: `${n * STEP_VH + 100}vh` }}>
          <div className="work__stage">
            <LazyCanvas
              tier={tier}
              shadows
              antialias={tier !== 'high'}
              camera={{ fov: 34, near: 0.1, far: 140, position: [0, 3, 12] }}
              fallback={<div className="stage-fallback">3D unavailable — use the grid view</div>}
            >
              <GalleryScene tier={tier} reduced={reduced} progressRef={progressRef} hoverRef={hoverRef} onHover={setHover} onOpen={onOpen} />
            </LazyCanvas>

            <div className="work__overlay">
              <div className="work__top">
                <div className="work__cats" role="tablist" aria-label="Categories">
                  {categories.map((c) => {
                    const first = projects.findIndex((p) => p.category === c.id)
                    if (first < 0) return null
                    return (
                      <button key={c.id} role="tab" aria-selected={shownCat.id === c.id} className={shownCat.id === c.id ? 'is-active' : ''} onClick={() => jumpTo(first)}>
                        <b>{c.index}</b> {c.label}
                      </button>
                    )
                  })}
                </div>
                <ViewToggle view={view} setView={setView} webgl={webgl} />
              </div>

              <div className="work__bottom">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={shown.id}
                    className="work__info"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <div className="work__info-head">
                      <span className="work__index">
                        {String(projects.indexOf(shown) + 1).padStart(2, '0')}
                        <small> / {String(n).padStart(2, '0')}</small>
                      </span>
                      <span className="work__cat">{shownCat.label}</span>
                    </div>
                    <h3 className="work__title">{shown.title}</h3>
                    <p className="work__desc">{shown.description}</p>
                    <div className="chips">
                      {shown.software.map((s) => (
                        <span className="chip" key={s}>
                          {s}
                        </span>
                      ))}
                    </div>
                    <button className="btn btn--solid" onClick={() => onOpen(shown)}>
                      <Play size={13} fill="currentColor" strokeWidth={0} /> <span>{shown.video || shown.embed ? 'Play project' : 'View project'}</span>
                    </button>
                  </motion.div>
                </AnimatePresence>

                <div className="work__rail">
                  <div className="work__arrows">
                    <button className="round-btn" onClick={() => jumpTo(active - 1)} disabled={active === 0} aria-label="Previous project">
                      <ChevronLeft size={20} strokeWidth={1.6} />
                    </button>
                    <button className="round-btn" onClick={() => jumpTo(active + 1)} disabled={active === n - 1} aria-label="Next project">
                      <ChevronRight size={20} strokeWidth={1.6} />
                    </button>
                  </div>
                  <div className="work__ticks" aria-hidden="true">
                    {projects.map((p, i) => (
                      <button key={p.id} tabIndex={-1} className={i === active ? 'is-active' : ''} onClick={() => jumpTo(i)} />
                    ))}
                  </div>
                </div>
              </div>
              <span className="work__hint" style={{ opacity: active === 0 && hover < 0 ? 1 : 0 }}>
                Scroll to travel · Hover to inspect · Click to play
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="work__grid">
          {projects.map((p) => (
            <ProjectCard key={p.id} project={p} onOpen={onOpen} />
          ))}
        </div>
      )}
    </section>
  )
}
