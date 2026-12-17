import { lazy, useRef } from 'react'
import { software } from '../data/software'
import { useEnv } from '../lib/env'
import { useReveal } from '../lib/hooks'
import LazyCanvas from './three/LazyCanvas'

const SoftwareScene = lazy(() => import('./three/SoftwareScene'))

export default function Software() {
  const { webgl, tier, reduced } = useEnv()
  const ref = useRef(null)
  useReveal(ref, { reduced })

  return (
    <section id="software" className="section software" ref={ref} aria-labelledby="software-title">
      <div className="software__grid">
        <div className="software__copy">
          <span className="eyebrow" data-reveal>
            <i /> <b>05</b> Software
          </span>
          <h2 id="software-title" className="h2" data-reveal data-reveal-delay="0.08">
            My <em>toolkit,</em> in orbit.
          </h2>
          <p className="lead" data-reveal data-reveal-delay="0.16">
            Every project starts with the right tool. These are the applications I work in every day — hover a tile to inspect it.
          </p>
          <ul className="software__names chips" data-reveal data-reveal-delay="0.22">
            {software.map((s) => (
              <li className="chip" key={s.name}>
                {s.name}
              </li>
            ))}
          </ul>
        </div>

        <div className="software__stage" data-reveal data-reveal-delay="0.1">
          {webgl ? (
            <LazyCanvas tier={tier} camera={{ fov: 34, near: 0.1, far: 80, position: [0, 1.6, 11.8] }} fallback={<div className="stage-fallback"><i /></div>}>
              <SoftwareScene tier={tier} reduced={reduced} />
            </LazyCanvas>
          ) : (
            <div className="stage-fallback">
              <i />
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
