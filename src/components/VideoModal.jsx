import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Loader2, Maximize2, Minimize2, Pause, Play, Volume2, VolumeX, X } from 'lucide-react'
import { categoryOf, kindOf } from '../data/projects'
import { asset, useAssetExists } from '../lib/assets'
import { lockScroll, unlockScroll } from '../lib/scroll'
import MediaPlaceholder from './MediaPlaceholder'

const fmt = (s) => {
  if (!Number.isFinite(s)) return '0:00'
  const m = Math.floor(s / 60)
  return `${m}:${String(Math.floor(s % 60)).padStart(2, '0')}`
}

/** Turns a YouTube / Vimeo watch URL into its embeddable form. Other URLs pass through. */
function toEmbed(url) {
  try {
    const u = new URL(url)
    if (u.hostname.includes('youtu.be')) return `https://www.youtube-nocookie.com/embed/${u.pathname.slice(1)}?autoplay=1&rel=0`
    if (u.hostname.includes('youtube.com')) {
      if (u.pathname.startsWith('/embed/')) return `https://www.youtube-nocookie.com/embed/${u.pathname.split('/')[2]}?autoplay=1&rel=0`
      const id = u.searchParams.get('v')
      if (id) return `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`
    }
    if (u.hostname.includes('vimeo.com') && !u.hostname.startsWith('player.')) return `https://player.vimeo.com/video/${u.pathname.split('/').filter(Boolean).pop()}?autoplay=1`
  } catch {
    /* not a URL */
  }
  return url
}

function Player({ src, poster, project, stageRef, wantFullscreen }) {
  const ref = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [failed, setFailed] = useState(false)
  const [loading, setLoading] = useState(true)
  const [isFs, setIsFs] = useState(false)

  const toggle = useCallback(() => {
    const v = ref.current
    if (!v) return
    if (v.paused) v.play().catch(() => {})
    else v.pause()
  }, [])

  const fullscreen = useCallback(() => {
    const stage = stageRef.current
    const v = ref.current
    if (document.fullscreenElement) document.exitFullscreen?.()
    else if (stage?.requestFullscreen) stage.requestFullscreen().catch(() => {})
    else v?.webkitEnterFullscreen?.() // iOS Safari
  }, [stageRef])

  useEffect(() => {
    const onFs = () => setIsFs(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', onFs)
    return () => document.removeEventListener('fullscreenchange', onFs)
  }, [])

  // start playing as soon as the file is ready: with sound first, muted if the browser refuses
  useEffect(() => {
    const v = ref.current
    if (!v) return undefined
    v.play().catch(() => {
      v.muted = true
      setMuted(true)
      v.play().catch(() => {})
    })
    if (wantFullscreen) fullscreen()
    return () => v.pause()
  }, [src]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const onKey = (e) => {
      if (e.code === 'Space' && e.target === document.body) {
        e.preventDefault()
        toggle()
      }
      if (e.key === 'f' || e.key === 'F') fullscreen()
      if (e.key === 'm' || e.key === 'M') setMuted((m) => !m)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [toggle, fullscreen])

  useEffect(() => {
    if (ref.current) ref.current.muted = muted
  }, [muted])

  const seek = (e) => {
    const v = ref.current
    if (!v || !duration) return
    const r = e.currentTarget.getBoundingClientRect()
    v.currentTime = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * duration
  }

  if (failed) return <MediaPlaceholder project={project} message={`Could not play this file · ${project.video}`} />

  return (
    <>
      <video
        ref={ref}
        src={src}
        poster={poster || undefined}
        preload="metadata"
        playsInline
        onClick={toggle}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onWaiting={() => setLoading(true)}
        onCanPlay={() => setLoading(false)}
        onError={() => setFailed(true)}
      />
      {loading && !failed && (
        <div className="player__big" style={{ pointerEvents: 'none' }}>
          <span style={{ background: 'transparent', border: 0, backdropFilter: 'none' }}>
            <Loader2 size={34} strokeWidth={1.4} className="spin" />
          </span>
        </div>
      )}
      {!playing && !loading && (
        <button className="player__big" onClick={toggle} aria-label="Play">
          <span>
            <Play size={34} fill="currentColor" strokeWidth={0} />
          </span>
        </button>
      )}
      <div className={`player__controls ${playing ? '' : 'is-paused'}`}>
        <button className="player__btn" onClick={toggle} aria-label={playing ? 'Pause' : 'Play'}>
          {playing ? <Pause size={18} fill="currentColor" strokeWidth={0} /> : <Play size={18} fill="currentColor" strokeWidth={0} />}
        </button>
        <span className="player__time">
          {fmt(time)} / {fmt(duration)}
        </span>
        <div className="player__seek" onPointerDown={seek} role="slider" aria-label="Seek" aria-valuemin={0} aria-valuemax={Math.round(duration)} aria-valuenow={Math.round(time)}>
          <i style={{ width: `${duration ? (time / duration) * 100 : 0}%` }} />
        </div>
        <button className="player__btn" onClick={() => setMuted((m) => !m)} aria-label={muted ? 'Unmute' : 'Mute'}>
          {muted ? <VolumeX size={18} strokeWidth={1.6} /> : <Volume2 size={18} strokeWidth={1.6} />}
        </button>
        <button className="player__btn" onClick={fullscreen} aria-label={isFs ? 'Exit full screen' : 'Full screen'}>
          {isFs ? <Minimize2 size={18} strokeWidth={1.6} /> : <Maximize2 size={18} strokeWidth={1.6} />}
        </button>
      </div>
    </>
  )
}

export default function VideoModal({ project, fullscreen = false, onClose, onStep, hasPrev, hasNext }) {
  const stageRef = useRef(null)
  const closeRef = useRef(null)
  const cat = categoryOf(project)
  const kind = kindOf(project)

  const videoOk = useAssetExists(kind === 'video' ? project.video : null)
  const imageOk = useAssetExists(kind === 'image' ? project.image : null)
  const posterOk = useAssetExists(kind === 'video' ? project.thumbnail : null)

  useEffect(() => {
    const previous = document.activeElement
    lockScroll()
    closeRef.current?.focus({ preventScroll: true })
    return () => {
      unlockScroll()
      previous?.focus?.({ preventScroll: true })
    }
  }, [])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight' && hasNext) onStep(1)
      if (e.key === 'ArrowLeft' && hasPrev) onStep(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, onStep, hasNext, hasPrev])

  const enterFs = () => {
    if (document.fullscreenElement) document.exitFullscreen?.()
    else stageRef.current?.requestFullscreen?.().catch(() => {})
  }

  let content
  if (kind === 'embed') {
    content = <iframe src={toEmbed(project.embed)} title={project.title} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />
  } else if (kind === 'video') {
    if (videoOk === null) {
      content = (
        <div className="player__big" style={{ pointerEvents: 'none' }}>
          <span style={{ background: 'transparent', border: 0 }}>
            <Loader2 size={34} strokeWidth={1.4} className="spin" />
          </span>
        </div>
      )
    } else if (videoOk) {
      content = <Player key={project.id} src={asset(project.video)} poster={posterOk ? asset(project.thumbnail) : null} project={project} stageRef={stageRef} wantFullscreen={fullscreen} />
    } else {
      content = <MediaPlaceholder project={project} />
    }
  } else if (imageOk) {
    content = (
      <>
        <img className="modal__image" src={asset(project.image)} alt={project.title} />
        <button className="player__btn" style={{ position: 'absolute', right: 14, bottom: 14, background: 'rgba(0,0,0,0.5)', zIndex: 4 }} onClick={enterFs} aria-label="Full screen">
          <Maximize2 size={18} strokeWidth={1.6} />
        </button>
      </>
    )
  } else {
    content = <MediaPlaceholder project={project} />
  }

  return (
    <motion.div className="modal" role="dialog" aria-modal="true" aria-label={project.title} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
      <div className="modal__backdrop" onClick={onClose} />
      <button ref={closeRef} className="round-btn modal__close" onClick={onClose} aria-label="Close">
        <X size={20} strokeWidth={1.6} />
      </button>
      <motion.div
        className="modal__panel"
        initial={{ opacity: 0, y: 36, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 24, scale: 0.97 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="modal__stage" ref={stageRef}>
          {content}
        </div>
        <div className="modal__bar">
          <div className="modal__meta">
            <span className="modal__cat">
              {cat.index} — {cat.label}
            </span>
            <h2 className="modal__title">{project.title}</h2>
            <p className="modal__desc">{project.description}</p>
            <div className="chips">
              {project.software.map((s) => (
                <span className="chip" key={s}>
                  {s}
                </span>
              ))}
            </div>
          </div>
          {(hasPrev || hasNext) && (
            <div className="modal__nav">
              <button className="round-btn" disabled={!hasPrev} onClick={() => onStep(-1)} aria-label="Previous project">
                <ChevronLeft size={20} strokeWidth={1.6} />
              </button>
              <button className="round-btn" disabled={!hasNext} onClick={() => onStep(1)} aria-label="Next project">
                <ChevronRight size={20} strokeWidth={1.6} />
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}
