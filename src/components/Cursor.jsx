import { useEffect, useRef } from 'react'
import { useCursorLabel } from '../lib/cursor'
import { useFinePointer } from '../lib/device'

/** Soft follower cursor (desktop only). 3D hover states can set a label such as "PLAY". */
export default function Cursor() {
  const fine = useFinePointer()
  const label = useCursorLabel()
  const ref = useRef(null)

  useEffect(() => {
    if (!fine) return undefined
    document.documentElement.classList.add('has-cursor')
    const el = ref.current
    let x = -100
    let y = -100
    let cx = x
    let cy = y
    let raf
    const move = (e) => {
      x = e.clientX
      y = e.clientY
    }
    const loop = () => {
      cx += (x - cx) * 0.2
      cy += (y - cy) * 0.2
      if (el) el.style.transform = `translate3d(${cx}px, ${cy}px, 0)`
      raf = requestAnimationFrame(loop)
    }
    window.addEventListener('pointermove', move, { passive: true })
    raf = requestAnimationFrame(loop)
    return () => {
      document.documentElement.classList.remove('has-cursor')
      window.removeEventListener('pointermove', move)
      cancelAnimationFrame(raf)
    }
  }, [fine])

  if (!fine) return null
  return (
    <div className="cursor" ref={ref} aria-hidden="true">
      <div className={`cursor__ring ${label ? 'has-label' : ''}`}>
        <span>{label}</span>
      </div>
    </div>
  )
}
