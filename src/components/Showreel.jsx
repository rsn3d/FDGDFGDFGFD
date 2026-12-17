import { lazy, useRef } from 'react'
import { Maximize2, Play } from 'lucide-react'
import { showreel } from '../data/projects'
import { useEnv } from '../lib/env'
import { useSectionProgress } from '../lib/hooks'
import MediaPlaceholder from './MediaPlaceholder'
import LazyCanvas from './three/LazyCanvas'

const ShowreelScene = lazy(() => import('./three/ShowreelScene'))

export default function Showreel({ onOpen }) {
  const { webgl, tier, reduced } = useEnv()
  const ref = useRef(null)
  const progress = useSectionProgress(ref, 'pin')

  return (
    <section id="showreel" className="showreel on-dark" ref={ref} aria-labelledby="showreel-title">
      <div className="showreel__sticky">
        {webgl ? (
          <LazyCanvas tier={tier} shadows={false} antialias={tier !== 'high'} camera={{ fov: 34, near: 0.1, far: 140, position: [-2, 3.8, 21] }} fallback={null}>
            <ShowreelScene tier={tier} reduced={reduced} progressRef={progress} project={showreel} onOpen={onOpen} />
          </LazyCanvas>
        ) : (
          <div className="showreel__fallback">
            <button onClick={() => onOpen(showreel)} aria-label="Play showreel">
              <MediaPlaceholder project={showreel} />
            </button>
          </div>
        )}

        <div className="showreel__copy">
          <div>
            <span className="eyebrow">
              <i /> <b>03</b> Showreel
            </span>
            <h2 id="showreel-title" className="showreel__title">
              Selected
              <br />
              Works.
            </h2>
            <p className="showreel__sub">One vision. Multiple dimensions.</p>
          </div>
          <div className="showreel__foot">
            <span style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button className="btn btn--light" onClick={() => onOpen(showreel)}>
                <Play size={13} fill="currentColor" strokeWidth={0} /> <span>Play showreel</span>
              </button>
              <button className="btn btn--line-light" onClick={() => onOpen(showreel, { fullscreen: true })}>
                <Maximize2 size={13} strokeWidth={1.8} /> <span>Full screen</span>
              </button>
            </span>
            <span>Showreel — 2026</span>
          </div>
        </div>
      </div>
    </section>
  )
}
