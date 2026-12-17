import { useEffect, useState } from 'react'

export function detectWebGL() {
  try {
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl')
    return !!(window.WebGLRenderingContext && gl)
  } catch {
    return false
  }
}

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Performance tier.  "high" = full cinematic (reflections, depth of field, glass transmission),
 * "medium" = glossy floor + shadows but no heavy passes, "low" = phones: reduced geometry, no shadows.
 * Override while testing with ?tier=high|medium|low in the URL.
 */
export function getTier() {
  const forced = new URLSearchParams(window.location.search).get('tier')
  if (['high', 'medium', 'low'].includes(forced)) return forced
  const coarse = window.matchMedia('(pointer: coarse)').matches
  const cores = navigator.hardwareConcurrency || 8
  const mem = navigator.deviceMemory || 8
  if (coarse && window.innerWidth < 820) return 'low'
  if (coarse || cores <= 4 || mem <= 4) return 'medium'
  return 'high'
}

export const tierConfig = {
  high: { dpr: [1, 2], shadows: true, shadowMap: 2048, reflector: true, reflectorRes: 1024, dof: true, transmission: true, sparkles: 90, msaa: 4, decor: 1 },
  medium: { dpr: [1, 1.5], shadows: true, shadowMap: 1024, reflector: false, reflectorRes: 0, dof: false, transmission: false, sparkles: 40, msaa: 0, decor: 0.7 },
  low: { dpr: [1, 1.25], shadows: false, shadowMap: 512, reflector: false, reflectorRes: 0, dof: false, transmission: false, sparkles: 0, msaa: 0, decor: 0.4 },
}

export function useMedia(query) {
  const [matches, setMatches] = useState(() => (typeof window !== 'undefined' ? window.matchMedia(query).matches : false))
  useEffect(() => {
    const mq = window.matchMedia(query)
    const onChange = () => setMatches(mq.matches)
    onChange()
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [query])
  return matches
}

export const useNarrow = () => useMedia('(max-width: 820px)')
export const useFinePointer = () => useMedia('(hover: hover) and (pointer: fine)')
