import { MathUtils } from 'three'

/** One global, normalised pointer (-1..1) shared by every 3D scene. */
export const pointer = { x: 0, y: 0, last: 0 }

if (typeof window !== 'undefined') {
  window.addEventListener(
    'pointermove',
    (e) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.y = -((e.clientY / window.innerHeight) * 2 - 1)
      pointer.last = performance.now()
    },
    { passive: true },
  )
}

/**
 * Smoothed parallax target. Call inside useFrame. When the pointer has been idle
 * (or on touch screens) a very slow breathing drift keeps the camera alive.
 */
export function stepParallax(state, time, dt, lambda = 3) {
  const idle = performance.now() - pointer.last > 2600
  const tx = idle ? Math.sin(time * 0.28) * 0.42 : pointer.x
  const ty = idle ? Math.cos(time * 0.21) * 0.24 : pointer.y
  state.x = MathUtils.damp(state.x, tx, lambda, dt)
  state.y = MathUtils.damp(state.y, ty, lambda, dt)
  return state
}
