import { useSyncExternalStore } from 'react'

let message = null
let timer
const listeners = new Set()

/** Small, quiet notification (used when a contact placeholder or resume file is missing). */
export function toast(text, ms = 3800) {
  message = { text, id: Date.now() }
  listeners.forEach((l) => l())
  clearTimeout(timer)
  timer = setTimeout(() => {
    message = null
    listeners.forEach((l) => l())
  }, ms)
}

const subscribe = (l) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

export const useToast = () => useSyncExternalStore(subscribe, () => message, () => null)
