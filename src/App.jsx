import { useCallback, useEffect, useMemo, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { projects } from './data/projects'
import { EnvContext } from './lib/env'
import { detectWebGL, getTier, prefersReducedMotion } from './lib/device'
import { initScroll, lockScroll, ScrollTrigger, unlockScroll } from './lib/scroll'
import About from './components/About'
import Contact from './components/Contact'
import Cursor from './components/Cursor'
import Hero3D from './components/Hero3D'
import LoadingScreen from './components/LoadingScreen'
import Navbar from './components/Navbar'
import Portfolio3D from './components/Portfolio3D'
import Showreel from './components/Showreel'
import Skills3D from './components/Skills3D'
import Software from './components/Software'
import Toast from './components/Toast'
import VideoModal from './components/VideoModal'

export default function App() {
  const webgl = useMemo(detectWebGL, [])
  const reduced = useMemo(prefersReducedMotion, [])
  const tier = useMemo(getTier, [])
  const env = useMemo(() => ({ webgl, tier, reduced }), [webgl, tier, reduced])

  const [sceneReady, setSceneReady] = useState(!webgl)
  const [started, setStarted] = useState(false)
  const [modal, setModal] = useState(null) // { project, fullscreen }

  useEffect(() => {
    clearTimeout(window.__boot)
  }, [])

  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)
    const off = initScroll({ smooth: !reduced })
    lockScroll() // the page stays still until the loader opens
    return off
  }, [reduced])

  const onReveal = useCallback(() => {
    unlockScroll()
    setStarted(true)
    requestAnimationFrame(() => ScrollTrigger.refresh())
  }, [])

  const open = useCallback((project, opts = {}) => setModal({ project, fullscreen: !!opts.fullscreen }), [])
  const close = useCallback(() => setModal(null), [])
  const step = useCallback((dir) => {
    setModal((m) => {
      if (!m) return m
      const i = projects.findIndex((p) => p.id === m.project.id)
      const next = projects[i + dir]
      return next ? { project: next, fullscreen: false } : m
    })
  }, [])

  const index = modal ? projects.findIndex((p) => p.id === modal.project.id) : -1

  return (
    <EnvContext.Provider value={env}>
      <LoadingScreen ready={sceneReady} reduced={reduced} onReveal={onReveal} />
      <Navbar show={started} />
      <main>
        <Hero3D start={started} onReady={() => setSceneReady(true)} webgl={webgl} tier={tier} reduced={reduced} />
        <About />
        <Portfolio3D onOpen={open} />
        <Showreel onOpen={open} />
        <Skills3D />
        <Software />
        <Contact />
      </main>
      <AnimatePresence>
        {modal && (
          <VideoModal
            key="video-modal"
            project={modal.project}
            fullscreen={modal.fullscreen}
            onClose={close}
            onStep={step}
            hasPrev={index > 0}
            hasNext={index < projects.length - 1}
          />
        )}
      </AnimatePresence>
      <Toast />
      <Cursor />
    </EnvContext.Provider>
  )
}
