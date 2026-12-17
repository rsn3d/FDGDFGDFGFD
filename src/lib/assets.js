import { useMemo } from 'react'
import manifest from 'virtual:media-manifest'

const BASE = import.meta.env.BASE_URL || '/'
const FILES = new Set(manifest)

const isExternal = (p) => /^(https?:)?\/\//i.test(p) || p.startsWith('data:') || p.startsWith('blob:')
const clean = (p) => p.replace(/^\.?\//, '')

/**
 * Turns "/assets/videos/x.mp4" or "assets/videos/x.mp4" into a URL that works both
 * locally and on GitHub Pages (project sites live under /repo-name/).
 */
export function asset(path) {
  if (!path) return ''
  if (isExternal(path)) return path
  return (BASE.endsWith('/') ? BASE : BASE + '/') + clean(path)
}

/**
 * Does this file exist? Local files are looked up in the build-time manifest of /public/assets
 * (see vite.config.js) — instant, and never causes a failed request. External URLs
 * (https://…) can't be checked ahead of time, so they are assumed to exist; the players fall
 * back to the placeholder if loading fails.
 */
export function hasAsset(path) {
  if (!path) return false
  if (isExternal(path)) return true
  return FILES.has(clean(path))
}

/** Promise flavour of hasAsset (kept so call-sites can stay async-friendly). */
export const checkAsset = (path) => Promise.resolve(hasAsset(path))

/** React flavour of hasAsset. */
export function useAssetExists(path) {
  return useMemo(() => hasAsset(path), [path])
}

/** Resolves to an <img> element, or null when the file is missing / fails to decode. */
export function loadImage(path) {
  return new Promise((resolve) => {
    if (!hasAsset(path)) return resolve(null)
    const img = new Image()
    img.decoding = 'async'
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = asset(path)
  })
}
