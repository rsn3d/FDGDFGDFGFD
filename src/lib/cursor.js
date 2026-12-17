import { useSyncExternalStore } from 'react'

/** Tiny store so 3D hover states can change the custom cursor label ("PLAY", "VIEW"…). */
let label = null
const listeners = new Set()

export const setCursorLabel = (next) => {
  if (label === next) return
  label = next
  listeners.forEach((l) => l())
}

const subscribe = (l) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

export const useCursorLabel = () => useSyncExternalStore(subscribe, () => label, () => null)
