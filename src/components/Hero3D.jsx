import { lazy, useEffect, useRef } from 'react'
import { ArrowDown } from 'lucide-react'
import { site } from '../data/site'
import { gsap, ScrollTrigger, scrollToId } from '../lib/scroll'
import LazyCanvas from './three/LazyCanvas'

const HeroScene = lazy(() => import('./three/HeroScene'))

const Letters = ({ text, offset = 0 }) => (
  <span className="hero__word" aria-hidden="true">
    {Array.from(text).map((ch, i) => (
      <span className="hero__char" key={i} style={{ '--i': i + offset }}>
        <span>{ch}</span>
      </span>
    ))}
  </span>
)

/** Pure-CSS stand-in shown when WebGL is unavailable. */
function HeroFallback() {
  return (
    <div className="hero__fallback" aria-hidden="true">
      <span className="hero__fallback-frame hero__fallback-frame--a" />
      <span className="hero__fallback-frame hero__fallback-frame--b" />
      <span className="hero__fallback-frame hero__fallback-frame--c" />
      <span className="hero__fallback-ring" />
    </div>
  )
}

export default function Hero3D({ start, onReady, webgl, tier, reduced }) {
  const sectionRef = useRef(null)
  const introRef = useRef({ t: 0 })
  const scrollRef = useRef({ p: 0 })
  const timecodeRef = useRef(null)

  // scroll: camera pushes through the set while the title lifts away
  useEffect(() => {
    const el = sectionRef.current
    const st = ScrollTrigger.create({
      trigger: el,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        scrollRef.current.p = self.progress
        el.style.setProperty('--hero-p', self.progress.toFixed(4))
      },
    })
    return () => st.kill()
  }, [])

  // cinematic intro: camera travel, then the title reveals via the `is-revealed` class
  useEffect(() => {
    const el = sectionRef.current
    if (!start) return undefined
    if (reduced || !webgl) {
      introRef.current.t = 1
      el.classList.add('is-revealed')
      return undefined
    }
    const tween = gsap.to(introRef.current, { t: 1, duration: 6.4, ease: 'power2.inOut' })
    const reveal = gsap.delayedCall(3.5, () => el.classList.add('is-revealed'))
    return () => {
      tween.kill()
      reveal.kill()
    }
  }, [start, reduced, webgl])

  // running timecode (24 fps) — a small cinematic detail
  useEffect(() => {
    const t0 = performance.now()
    const id = setInterval(() => {
      const f = Math.floor(((performance.now() - t0) / 1000) * 24)
      const pad = (n) => String(n).padStart(2, '0')
      const s = Math.floor(f / 24)
      if (timecodeRef.current) timecodeRef.current.textContent = `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}:${pad(f % 24)}`
    }, 1000 / 12)
    return () => clearInterval(id)
  }, [])

  return (
    <section id="hero" className="hero" ref={sectionRef} aria-label="Introduction">
      <div className="hero__stick">
        <div className="hero__canvas">
          {webgl ? (
            <LazyCanvas
              eager
              tier={tier}
              shadows
              antialias={tier !== 'high'}
              camera={{ fov: 34, near: 0.1, far: 120, position: [-3.4, 1.2, 3.2] }}
              fallback={<HeroFallback />}
            >
              <HeroScene introRef={introRef} scrollRef={scrollRef} tier={tier} reduced={reduced} onReady={onReady} />
            </LazyCanvas>
          ) : (
            <HeroFallback />
          )}
          <div className="hero__veil" />
        </div>

        <div className="hero__frame" aria-hidden="true">
          <i className="vf vf--tl" />
          <i className="vf vf--tr" />
          <i className="vf vf--bl" />
          <i className="vf vf--br" />
          <span className="hero__rec">
            <b /> REC
          </span>
          <span className="hero__spec">4K · 24 FPS · RAW</span>
          <span className="hero__tc" ref={timecodeRef}>00:00:00:00</span>
        </div>

        <div className="hero__content">
          <p className="hero__kicker">
            <span>Portfolio</span>
            <span className="hero__kicker-line" />
            <span>{site.copyrightYear}</span>
          </p>
          <h1 className="hero__title" aria-label={`${site.firstName} ${site.lastName}`}>
            <span className="hero__line">
              <Letters text={site.firstName} />
            </span>
            <span className="hero__line">
              <Letters text={site.lastName} offset={3} />
            </span>
          </h1>
          <p className="hero__role reveal-up" style={{ '--d': '0.55s' }}>
            {site.role}
          </p>
          <p className="hero__tagline reveal-up" style={{ '--d': '0.7s' }}>
            “{site.tagline}”
          </p>
          <div className="hero__cta reveal-up" style={{ '--d': '0.9s' }}>
            <button className="btn btn--solid" onClick={() => scrollToId('work')}>
              <span>Explore my work</span>
            </button>
            <button className="btn btn--ghost" onClick={() => scrollToId('contact')}>
              <span>Let’s connect</span>
            </button>
          </div>
        </div>

        <button className="hero__scroll reveal-up" style={{ '--d': '1.2s' }} onClick={() => scrollToId('about')} aria-label="Scroll to About">
          <span className="hero__scroll-track">
            <ArrowDown size={14} strokeWidth={1.6} />
          </span>
          <span>Scroll</span>
        </button>
      </div>
    </section>
  )
}
