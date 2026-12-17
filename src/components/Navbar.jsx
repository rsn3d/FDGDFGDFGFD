import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { nav, site } from '../data/site'
import { scrollToId } from '../lib/scroll'

export default function Navbar({ show }) {
  const [active, setActive] = useState('')
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const ids = ['hero', ...nav.map((n) => n.id)]
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean)
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(e.target.id))
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    els.forEach((el) => obs.observe(el))
    return () => obs.disconnect()
  }, [])

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const go = (id) => {
    setOpen(false)
    // wait a tick so the mobile sheet can close before the scroll starts
    setTimeout(() => scrollToId(id), open ? 220 : 0)
  }

  return (
    <header className={`nav ${show ? 'is-visible' : ''} ${open ? 'is-open' : ''}`}>
      <div className="nav__bar">
        <a
          className="nav__brand"
          href="#hero"
          onClick={(e) => {
            e.preventDefault()
            go('hero')
          }}
          aria-label={`${site.fullName} — back to top`}
        >
          <span className="nav__mark">RC</span>
          <span className="nav__name">{site.firstName} {site.lastName}</span>
        </a>

        <nav className="nav__links" aria-label="Primary">
          {nav.map((n) => (
            <a
              key={n.id}
              href={`#${n.id}`}
              className={active === n.id ? 'is-active' : ''}
              onClick={(e) => {
                e.preventDefault()
                go(n.id)
              }}
            >
              {n.label}
            </a>
          ))}
        </nav>

        <button className="nav__cta" onClick={() => go('contact')}>
          Let’s connect
        </button>
        <button className="nav__burger" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
          {open ? <X size={20} strokeWidth={1.6} /> : <Menu size={20} strokeWidth={1.6} />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            className="nav__sheet"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            {nav.map((n, i) => (
              <motion.a
                key={n.id}
                href={`#${n.id}`}
                initial={{ opacity: 0, x: -14 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.05 + i * 0.04 }}
                className={active === n.id ? 'is-active' : ''}
                onClick={(e) => {
                  e.preventDefault()
                  go(n.id)
                }}
              >
                <small>0{i + 1}</small>
                {n.label}
              </motion.a>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
