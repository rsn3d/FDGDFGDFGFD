import { useEffect, useRef, useState } from 'react'
import { site } from '../data/site'

const TICKS = Array.from({ length: 48 }, (_, i) => i)

/**
 * Film-leader style loader. Progress is real: it only completes once the hero scene
 * has rendered its first frames (or after a safety timeout), then the shutter opens
 * and the hero camera starts its move.
 */
export default function LoadingScreen({ ready, reduced, onReveal }) {
  const [pct, setPct] = useState(0)
  const [phase, setPhase] = useState('loading')
  const readyRef = useRef(ready)
  readyRef.current = ready

  useEffect(() => {
    let raf
    let prog = 0
    const start = performance.now()
    const minimum = reduced ? 500 : 2100
    const loop = (now) => {
      const elapsed = now - start
      const done = readyRef.current || elapsed > 9000
      const cap = Math.min(1, elapsed / minimum)
      const target = done ? cap : Math.min(0.9, cap * 0.9)
      prog += (target - prog) * 0.12
      const next = Math.min(100, Math.round(prog * 100))
      setPct((p) => (p === next ? p : next))
      if (done && elapsed >= minimum && prog > 0.995) {
        setPct(100)
        setPhase('exiting')
        onReveal?.()
        setTimeout(() => setPhase('gone'), reduced ? 100 : 1500)
        return
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [reduced]) // eslint-disable-line react-hooks/exhaustive-deps

  if (phase === 'gone') return null

  const circumference = 2 * Math.PI * 78
  return (
    <div className={`loader ${phase === 'exiting' ? 'is-exiting' : ''}`} role="status" aria-live="polite" aria-label="Loading">
      <div className="loader__panel loader__panel--top" />
      <div className="loader__panel loader__panel--bottom" />
      <div className="loader__line" />
      <div className="loader__content">
        <div className="loader__top">
          <span>{site.fullName}</span>
          <span>Portfolio — {site.copyrightYear}</span>
        </div>
        <div className="loader__center">
          <svg className="loader__reticle" viewBox="0 0 200 200" aria-hidden="true">
            <circle cx="100" cy="100" r="78" className="loader__ring-bg" />
            <circle
              cx="100"
              cy="100"
              r="78"
              className="loader__ring"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - pct / 100)}
              transform="rotate(-90 100 100)"
            />
            {TICKS.map((i) => (
              <line key={i} x1="100" y1="6" x2="100" y2={i % 4 === 0 ? 17 : 12} transform={`rotate(${(i / TICKS.length) * 360} 100 100)`} className="loader__tick" />
            ))}
            <line x1="100" y1="84" x2="100" y2="116" className="loader__cross" />
            <line x1="84" y1="100" x2="116" y2="100" className="loader__cross" />
          </svg>
          <div className="loader__count">{String(pct).padStart(3, '0')}</div>
        </div>
        <div className="loader__bottom">
          <span>Loading experience</span>
          <span className="loader__bar">
            <i style={{ transform: `scaleX(${pct / 100})` }} />
          </span>
          <span>{site.tagline}</span>
        </div>
      </div>
    </div>
  )
}
