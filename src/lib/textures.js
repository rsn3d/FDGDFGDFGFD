import { useEffect, useState } from 'react'
import * as THREE from 'three'
import { categoryOf, expectedFile, projectIndex } from '../data/projects'
import { asset, checkAsset, loadImage } from './assets'
import { CSS_DISPLAY, CSS_MONO, fontsReady } from './fonts'

/* -------------------------------------------------------------------------- */
/*  Placeholder frames (used whenever a video / thumbnail has not been added)  */
/* -------------------------------------------------------------------------- */

const THEMES = [
  { a: '#f1f1ed', b: '#d8d8d2', ink: '#171717', dim: 'rgba(23,23,23,0.5)', grid: 'rgba(23,23,23,0.055)', ghost: 'rgba(23,23,23,0.06)', glow: 'rgba(255,255,255,0.7)' },
  { a: '#232322', b: '#0b0b0a', ink: '#F4F4F1', dim: 'rgba(244,244,241,0.55)', grid: 'rgba(244,244,241,0.05)', ghost: 'rgba(244,244,241,0.05)', glow: 'rgba(197,164,109,0.22)' },
  { a: '#eee4d2', b: '#d2c1a0', ink: '#171717', dim: 'rgba(23,23,23,0.5)', grid: 'rgba(23,23,23,0.055)', ghost: 'rgba(23,23,23,0.06)', glow: 'rgba(255,248,232,0.7)' },
]
const GOLD = '#C5A46D'

const setSpacing = (ctx, px) => {
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${px}px`
}
const setStretch = (ctx, value) => {
  if ('fontStretch' in ctx) ctx.fontStretch = value
}

function fitText(ctx, text, maxWidth, startSize, font) {
  let size = startSize
  ctx.font = font(size)
  while (ctx.measureText(text).width > maxWidth && size > 18) {
    size -= 2
    ctx.font = font(size)
  }
  return size
}

export function drawPlaceholder(ctx, W, H, project, { showPath = true } = {}) {
  const s = W / 1280
  const cat = categoryOf(project)
  const theme = THEMES[(parseInt(cat.index, 10) + Math.max(0, projectIndex(project))) % 3]

  // base
  const g = ctx.createLinearGradient(0, 0, W, H)
  g.addColorStop(0, theme.a)
  g.addColorStop(1, theme.b)
  ctx.fillStyle = g
  ctx.fillRect(0, 0, W, H)
  const r = ctx.createRadialGradient(W * 0.72, H * 0.2, 0, W * 0.72, H * 0.2, W * 0.75)
  r.addColorStop(0, theme.glow)
  r.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = r
  ctx.fillRect(0, 0, W, H)

  // fine grid + rule-of-thirds guides
  ctx.lineWidth = Math.max(1, s)
  ctx.strokeStyle = theme.grid
  ctx.beginPath()
  for (let x = 0; x <= W; x += 80 * s) {
    ctx.moveTo(x, 0)
    ctx.lineTo(x, H)
  }
  for (let y = 0; y <= H; y += 80 * s) {
    ctx.moveTo(0, y)
    ctx.lineTo(W, y)
  }
  ctx.stroke()
  ctx.strokeStyle = theme.dim.replace(/0\.[0-9]+\)/, '0.16)')
  ctx.beginPath()
  ;[1 / 3, 2 / 3].forEach((t) => {
    ctx.moveTo(W * t, 0)
    ctx.lineTo(W * t, H)
    ctx.moveTo(0, H * t)
    ctx.lineTo(W, H * t)
  })
  ctx.stroke()

  // ghost numeral
  ctx.save()
  setStretch(ctx, 'expanded')
  ctx.font = `800 ${560 * s}px ${CSS_DISPLAY}`
  ctx.textAlign = 'right'
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = theme.ghost
  setSpacing(ctx, -12 * s)
  ctx.fillText(cat.index, W - 30 * s, H - 20 * s)
  ctx.restore()

  // viewfinder brackets
  const m = 46 * s
  const l = 58 * s
  ctx.strokeStyle = theme.ink
  ctx.globalAlpha = 0.7
  ctx.lineWidth = 3 * s
  ctx.beginPath()
  ;[
    [m, m, 1, 1],
    [W - m, m, -1, 1],
    [m, H - m, 1, -1],
    [W - m, H - m, -1, -1],
  ].forEach(([x, y, dx, dy]) => {
    ctx.moveTo(x + dx * l, y)
    ctx.lineTo(x, y)
    ctx.lineTo(x, y + dy * l)
  })
  ctx.stroke()
  ctx.globalAlpha = 1

  // REC + timecode
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'left'
  ctx.font = `500 ${20 * s}px ${CSS_MONO}`
  setSpacing(ctx, 3 * s)
  ctx.fillStyle = GOLD
  ctx.beginPath()
  ctx.arc(m + 24 * s, m + 30 * s, 7 * s, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = theme.ink
  ctx.fillText('REC', m + 44 * s, m + 31 * s)
  ctx.textAlign = 'right'
  ctx.fillStyle = theme.dim
  ctx.fillText('00:00:00:00', W - m - 24 * s, m + 31 * s)

  // play mark
  const cx = W / 2
  const cy = H * 0.42
  ctx.strokeStyle = theme.ink
  ctx.lineWidth = 2.5 * s
  ctx.globalAlpha = 0.85
  ctx.beginPath()
  ctx.arc(cx, cy, 70 * s, 0, Math.PI * 2)
  ctx.stroke()
  ctx.globalAlpha = 1
  ctx.fillStyle = theme.ink
  ctx.beginPath()
  ctx.moveTo(cx - 17 * s, cy - 28 * s)
  ctx.lineTo(cx - 17 * s, cy + 28 * s)
  ctx.lineTo(cx + 31 * s, cy)
  ctx.closePath()
  ctx.fill()

  // category + title
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.font = `500 ${21 * s}px ${CSS_MONO}`
  setSpacing(ctx, 4 * s)
  ctx.fillStyle = GOLD
  ctx.fillText(`${cat.index} — ${cat.label}`, 92 * s, H - 178 * s)
  ctx.fillStyle = GOLD
  ctx.fillRect(92 * s, H - 160 * s, 64 * s, 3 * s)

  setSpacing(ctx, -1 * s)
  setStretch(ctx, 'semi-expanded')
  const title = project.title.toUpperCase()
  const size = fitText(ctx, title, W - 190 * s, 76 * s, (z) => `800 ${z}px ${CSS_DISPLAY}`)
  ctx.fillStyle = theme.ink
  ctx.fillText(title, 92 * s, H - 160 * s + size + 16 * s)

  // the file this slot is waiting for
  if (showPath) {
    setStretch(ctx, 'normal')
    ctx.textAlign = 'center'
    ctx.font = `500 ${17 * s}px ${CSS_MONO}`
    setSpacing(ctx, 2 * s)
    ctx.fillStyle = theme.dim
    const file = expectedFile(project) || ''
    ctx.fillText(`ADD YOUR WORK  ·  ${file.replace(/^\//, '').toUpperCase()}`, W / 2, cy + 128 * s)
  }
}

export function makePlaceholder(project, width = 1280) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = Math.round((width * 9) / 16)
  const ctx = canvas.getContext('2d')
  const redraw = () => drawPlaceholder(ctx, canvas.width, canvas.height, project)
  redraw()
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return { canvas, texture, redraw }
}

/** Crop a texture to 16:9 "cover" style regardless of the source aspect. */
export function coverFit(texture, sourceAspect, target = 16 / 9) {
  if (sourceAspect > target) {
    texture.repeat.set(target / sourceAspect, 1)
    texture.offset.set((1 - target / sourceAspect) / 2, 0)
  } else {
    texture.repeat.set(1, sourceAspect / target)
    texture.offset.set(0, (1 - sourceAspect / target) / 2)
  }
}

/**
 * Texture for a project: starts as a generated placeholder, swaps to the real
 * thumbnail as soon as the file is found.  Everything is disposed on unmount.
 */
export function useProjectTexture(project, { width = 1280 } = {}) {
  const [state, setState] = useState({ texture: null, real: false })
  useEffect(() => {
    let cancelled = false
    const created = []
    const ph = makePlaceholder(project, width)
    created.push(ph.texture)
    setState({ texture: ph.texture, real: false })
    fontsReady().then(() => {
      if (cancelled) return
      ph.redraw()
      ph.texture.needsUpdate = true
    })
    const source = project.thumbnail || project.image
    if (source) {
      loadImage(source).then((img) => {
        if (cancelled || !img) return
        const tex = new THREE.Texture(img)
        tex.colorSpace = THREE.SRGBColorSpace
        tex.anisotropy = 8
        coverFit(tex, img.naturalWidth / img.naturalHeight)
        tex.needsUpdate = true
        created.push(tex)
        setState({ texture: tex, real: true })
      })
    }
    return () => {
      cancelled = true
      created.forEach((t) => t.dispose())
    }
  }, [project.id, project.thumbnail, project.image, width]) // eslint-disable-line react-hooks/exhaustive-deps
  return state
}

/** Optional image texture (e.g. an official software logo). null if the file is missing. */
export function useOptionalTexture(path) {
  const [texture, setTexture] = useState(null)
  useEffect(() => {
    if (!path) return undefined
    let cancelled = false
    let tex
    loadImage(path).then((img) => {
      if (cancelled || !img) return
      tex = new THREE.Texture(img)
      tex.colorSpace = THREE.SRGBColorSpace
      tex.anisotropy = 8
      tex.needsUpdate = true
      setTexture(tex)
    })
    return () => {
      cancelled = true
      tex?.dispose()
      setTexture(null)
    }
  }, [path])
  return texture
}

/**
 * Lazy hover preview. The <video> element is only created after a short hover delay,
 * only if the file exists, and everything is torn down when the pointer leaves.
 */
export function useVideoPreview(project, active, { delay = 320 } = {}) {
  const [texture, setTexture] = useState(null)
  useEffect(() => {
    if (!active || !project.video) return undefined
    let cancelled = false
    let video
    let tex
    const timer = setTimeout(async () => {
      if (!(await checkAsset(project.video)) || cancelled) return
      video = document.createElement('video')
      video.muted = true
      video.loop = true
      video.playsInline = true
      video.preload = 'metadata'
      video.crossOrigin = 'anonymous'
      video.src = asset(project.video)
      try {
        await video.play()
      } catch {
        return
      }
      if (cancelled) return
      tex = new THREE.VideoTexture(video)
      tex.colorSpace = THREE.SRGBColorSpace
      coverFit(tex, video.videoWidth / video.videoHeight || 16 / 9)
      setTexture(tex)
    }, delay)
    return () => {
      cancelled = true
      clearTimeout(timer)
      setTexture(null)
      if (video) {
        video.pause()
        video.removeAttribute('src')
        video.load()
      }
      tex?.dispose()
    }
  }, [active, project.video, delay])
  return texture
}

/* -------------------------------------------------------------------------- */
/*  Procedural textures for the studio props                                  */
/* -------------------------------------------------------------------------- */

let sheen
/** Soft diagonal glass reflection laid over every screen (shared, tiny). */
export function getSheenTexture() {
  if (sheen) return sheen
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 144
  const ctx = c.getContext('2d')
  const g = ctx.createLinearGradient(0, 0, 256, 144)
  g.addColorStop(0, 'rgba(255,255,255,0.55)')
  g.addColorStop(0.32, 'rgba(255,255,255,0.12)')
  g.addColorStop(0.34, 'rgba(255,255,255,0)')
  g.addColorStop(0.62, 'rgba(255,255,255,0)')
  g.addColorStop(0.7, 'rgba(255,255,255,0.1)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 256, 144)
  sheen = new THREE.CanvasTexture(c)
  sheen.colorSpace = THREE.SRGBColorSpace
  return sheen
}

/** The edit-suite ultrawide monitor: a believable NLE interface. */
export function makeNLETexture() {
  const W = 1792
  const H = 744
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const x = c.getContext('2d')
  const rr = (px, py, w, h, r, fill) => {
    x.beginPath()
    x.roundRect(px, py, w, h, r)
    x.fillStyle = fill
    x.fill()
  }
  x.fillStyle = '#121214'
  x.fillRect(0, 0, W, H)
  // top bar
  rr(0, 0, W, 44, 0, '#1a1a1d')
  ;['#ff5f57', '#febc2e', '#28c840'].forEach((col, i) => {
    x.fillStyle = col
    x.beginPath()
    x.arc(26 + i * 24, 22, 7, 0, Math.PI * 2)
    x.fill()
  })
  x.fillStyle = '#8b8b92'
  x.font = `500 18px ${CSS_MONO}`
  x.textAlign = 'center'
  x.fillText('SHOWREEL_2026 — EDIT', W / 2, 28)
  // media bin
  rr(14, 58, 430, 356, 10, '#1a1a1d')
  const tints = ['#3a4a5c', '#5c4a3a', '#2f4d45', '#5a3a4a', '#4b4b5e', '#6b5a3a', '#3a5a6b', '#4a3a5c']
  for (let i = 0; i < 8; i++) {
    const cx = 30 + (i % 4) * 100
    const cy = 78 + Math.floor(i / 4) * 150
    const gg = x.createLinearGradient(cx, cy, cx + 90, cy + 56)
    gg.addColorStop(0, tints[i])
    gg.addColorStop(1, '#17171a')
    rr(cx, cy, 90, 56, 6, gg)
    rr(cx, cy + 62, 60, 7, 3, '#2a2a2f')
    rr(cx, cy + 76, 40, 7, 3, '#222226')
  }
  // program monitor
  rr(458, 58, 880, 356, 10, '#0a0a0b')
  const pg = x.createLinearGradient(470, 70, 1326, 402)
  pg.addColorStop(0, '#d8c8aa')
  pg.addColorStop(0.45, '#7d8a96')
  pg.addColorStop(1, '#1b2128')
  rr(474, 72, 848, 328, 6, pg)
  x.fillStyle = 'rgba(255,255,255,0.18)'
  x.beginPath()
  x.arc(1000, 250, 90, 0, Math.PI * 2)
  x.fill()
  x.strokeStyle = 'rgba(255,255,255,0.5)'
  x.lineWidth = 2
  x.strokeRect(474 + 40, 72 + 30, 848 - 80, 328 - 60)
  // inspector
  rr(1352, 58, 426, 356, 10, '#1a1a1d')
  for (let i = 0; i < 7; i++) {
    x.fillStyle = '#34343a'
    x.fillRect(1376, 88 + i * 46, 160, 8)
    rr(1560, 82 + i * 46, 190, 20, 10, '#26262b')
    rr(1560, 82 + i * 46, 60 + ((i * 53) % 120), 20, 10, i % 3 === 0 ? '#C5A46D' : '#5a5a63')
  }
  // timeline
  rr(14, 428, W - 28, 302, 10, '#18181b')
  x.fillStyle = '#6e6e76'
  x.font = `500 14px ${CSS_MONO}`
  x.textAlign = 'left'
  for (let i = 0; i < 28; i++) {
    const px = 150 + i * 58
    x.fillRect(px, 448, 1, i % 4 === 0 ? 14 : 8)
    if (i % 4 === 0) x.fillText(`00:${String(i * 2).padStart(2, '0')}`, px + 5, 472)
  }
  const tracks = [
    ['#4a5d78', '#C5A46D', '#4a5d78', '#6b7a93'],
    ['#6a6a72', '#55555d', '#7a7a82', '#55555d'],
    ['#7a5f48', '#8f7258', '#6b5440', '#8f7258'],
    ['#3d6b5c', '#4d8070', '#3d6b5c', '#4d8070'],
  ]
  tracks.forEach((row, ti) => {
    const y = 486 + ti * 56
    x.fillStyle = '#26262b'
    x.fillRect(28, y + 10, 90, 30)
    let px = 150 + ti * 24
    row.forEach((col, ci) => {
      const w = 190 + ((ci * 97 + ti * 61) % 220)
      rr(px, y, w, 44, 6, col)
      x.fillStyle = 'rgba(255,255,255,0.22)'
      x.fillRect(px + 10, y + 12, w * 0.4, 5)
      px += w + 10
    })
  })
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  return tex
}

export function makeKeyboardTexture() {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 170
  const x = c.getContext('2d')
  x.fillStyle = '#d9d9d4'
  x.fillRect(0, 0, 512, 170)
  const rows = [14, 13, 13, 12, 8]
  rows.forEach((n, r) => {
    const kw = (492 - (n - 1) * 5) / n
    for (let i = 0; i < n; i++) {
      x.fillStyle = r === 4 && i === 3 ? '#f4f4f1' : '#f9f9f6'
      x.beginPath()
      x.roundRect(10 + i * (kw + 5), 10 + r * 31, r === 4 && i === 3 ? kw * 3 : kw, 26, 4)
      x.fill()
    }
  })
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}
