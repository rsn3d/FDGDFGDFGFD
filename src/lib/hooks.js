import { useEffect, useRef } from 'react'
import { gsap, ScrollTrigger } from './scroll'

/**
 * Writes 0..1 progress of an element passing through the viewport into a ref.
 * `mode: 'pass'`  -> 0 when the top enters the bottom of the screen, 1 when the bottom leaves the top.
 * `mode: 'pin'`   -> 0 when the top hits the top of the screen, 1 when the bottom hits the bottom (sticky sections).
 */
export function useSectionProgress(elRef, mode = 'pass') {
  const progress = useRef({ p: 0 })
  useEffect(() => {
    const el = elRef.current
    if (!el) return undefined
    const st = ScrollTrigger.create({
      trigger: el,
      start: mode === 'pin' ? 'top top' : 'top bottom',
      end: mode === 'pin' ? 'bottom bottom' : 'bottom top',
      onUpdate: (self) => {
        progress.current.p = self.progress
      },
    })
    progress.current.p = st.progress
    return () => st.kill()
  }, [elRef, mode])
  return progress
}

/** Fade-and-rise reveal for every [data-reveal] element inside the ref'd container. */
export function useReveal(containerRef, { reduced = false, deps = [] } = {}) {
  useEffect(() => {
    const root = containerRef.current
    if (!root) return undefined
    const items = root.querySelectorAll('[data-reveal]')
    if (reduced) {
      gsap.set(items, { autoAlpha: 1, y: 0 })
      return undefined
    }
    const ctx = gsap.context(() => {
      items.forEach((el) => {
        const delay = parseFloat(el.dataset.revealDelay || '0')
        gsap.fromTo(
          el,
          { autoAlpha: 0, y: 36 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 1.1,
            delay,
            ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          },
        )
      })
    }, root)
    return () => ctx.revert()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [containerRef, reduced, ...deps])
}
