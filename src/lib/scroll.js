import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

let lenis = null
let tick = null

/** Smooth scrolling (Lenis) wired into GSAP's ticker so ScrollTrigger stays in sync. */
export function initScroll({ smooth = true } = {}) {
  if (!smooth) return () => {}
  lenis = new Lenis({
    duration: 1.15,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 0.95,
  })
  lenis.on('scroll', ScrollTrigger.update)
  tick = (time) => lenis.raf(time * 1000)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)
  return () => {
    gsap.ticker.remove(tick)
    lenis?.destroy()
    lenis = null
  }
}

export const lockScroll = () => {
  lenis?.stop()
  document.documentElement.classList.add('is-locked')
}
export const unlockScroll = () => {
  lenis?.start()
  document.documentElement.classList.remove('is-locked')
}

/** Smoothly scroll to a section id (without the #), or to an absolute y position. */
export function scrollToId(id, { offset = 0, duration = 1.7, immediate = false } = {}) {
  const el = document.getElementById(id)
  if (!el) return
  if (lenis) lenis.scrollTo(el, { offset, duration, immediate })
  else el.scrollIntoView({ behavior: immediate ? 'auto' : 'smooth' })
}

export function scrollToY(y, { duration = 1.5 } = {}) {
  if (lenis) lenis.scrollTo(y, { duration })
  else window.scrollTo({ top: y, behavior: 'smooth' })
}

export { gsap, ScrollTrigger }
