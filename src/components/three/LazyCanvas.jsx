import { Component, Suspense, useEffect, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { tierConfig } from '../../lib/device'

class SceneBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(error) {
    // eslint-disable-next-line no-console
    console.warn('[3D] scene disabled, showing fallback:', error?.message || error)
  }
  render() {
    return this.state.failed ? this.props.fallback ?? null : this.props.children
  }
}

/** Calls onReady once the scene has actually rendered a few frames. */
export function ReadySignal({ onReady, frames = 4 }) {
  const count = useRef(0)
  useFrame(() => {
    if (count.current > frames) return
    count.current += 1
    if (count.current === frames) onReady?.()
  })
  return null
}

/**
 * A <Canvas> that only exists when its section is near the viewport and only
 * renders while it is actually on screen (frameloop 'never' otherwise).
 * Every scene in the site goes through this, so off-screen 3D costs nothing.
 */
export default function LazyCanvas({
  children,
  tier = 'medium',
  className = '',
  camera,
  fallback = null,
  shadows = false,
  eager = false,
  rootMargin = '90% 0px',
  antialias = true,
  flat = false,
  onCreated,
  style,
  ...rest
}) {
  const ref = useRef(null)
  const [near, setNear] = useState(eager)
  const [visible, setVisible] = useState(eager)

  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      setNear(true)
      setVisible(true)
      return undefined
    }
    const nearObs = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin })
    const visObs = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: '8% 0px' })
    nearObs.observe(el)
    visObs.observe(el)
    return () => {
      nearObs.disconnect()
      visObs.disconnect()
    }
  }, [rootMargin])

  const cfg = tierConfig[tier]

  return (
    <div ref={ref} className={`canvas-wrap ${className}`} style={style}>
      {near && (
        <SceneBoundary fallback={fallback}>
          <Canvas
            frameloop={visible ? 'always' : 'never'}
            dpr={cfg.dpr}
            shadows={shadows && cfg.shadows}
            camera={camera}
            flat={flat}
            gl={{ antialias, powerPreference: 'high-performance', alpha: false, stencil: false }}
            onCreated={onCreated}
            {...rest}
          >
            <Suspense fallback={null}>{children}</Suspense>
          </Canvas>
        </SceneBoundary>
      )}
    </div>
  )
}
