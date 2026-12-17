import { lazy, useRef } from 'react'
import { ArrowUp, AtSign, Download, Link2, Mail, MapPin } from 'lucide-react'
import { isPlaceholder, site } from '../data/site'
import { asset, checkAsset } from '../lib/assets'
import { useEnv } from '../lib/env'
import { useReveal } from '../lib/hooks'
import { scrollToId } from '../lib/scroll'
import { toast } from '../lib/toast'
import LazyCanvas from './three/LazyCanvas'

const ContactScene = lazy(() => import('./three/ContactScene'))

const emailHref = (v) => `mailto:${v}?subject=${encodeURIComponent('Project enquiry')}`
const handleOf = (url) => (url || '').replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '')

export default function Contact() {
  const { webgl, tier, reduced } = useEnv()
  const ref = useRef(null)
  useReveal(ref, { reduced })

  const needs = (what, where) => toast(`Add your ${what} in ${where} — it still shows the placeholder.`)

  const sendEmail = () => (isPlaceholder(site.email) ? needs('email address', 'src/data/site.js') : (window.location.href = emailHref(site.email)))
  const connect = () => {
    const link = !isPlaceholder(site.linkedin) ? site.linkedin : !isPlaceholder(site.instagram) ? site.instagram : null
    if (link) window.open(link, '_blank', 'noopener,noreferrer')
    else needs('LinkedIn or Instagram link', 'src/data/site.js')
  }
  const resume = async () => {
    if (await checkAsset(site.resume)) {
      const a = document.createElement('a')
      a.href = asset(site.resume)
      a.download = site.resume.split('/').pop()
      document.body.appendChild(a)
      a.click()
      a.remove()
    } else {
      toast(`Resume not added yet — save your PDF as public/${site.resume}`)
    }
  }

  const rows = [
    { label: 'Email', value: site.email, href: emailHref(site.email), icon: Mail },
    { label: 'Instagram', value: site.instagram, href: site.instagram, icon: AtSign, text: handleOf(site.instagram) },
    { label: 'LinkedIn', value: site.linkedin, href: site.linkedin, icon: Link2, text: handleOf(site.linkedin) },
    { label: 'Location', value: site.location, icon: MapPin },
  ]

  return (
    <>
      <section id="contact" className="contact" ref={ref} aria-labelledby="contact-title">
        <div className="contact__wrap">
          <div className="contact__copy">
            <span className="eyebrow" data-reveal>
              <i /> <b>06</b> Contact
            </span>
            <h2 id="contact-title" className="contact__title" data-reveal data-reveal-delay="0.08">
              Have a project
              <br />
              in mind?
            </h2>
            <p className="contact__sub" data-reveal data-reveal-delay="0.16">
              Let’s create something worth watching.
            </p>
            <div className="contact__actions" data-reveal data-reveal-delay="0.22">
              <button className="btn btn--solid" onClick={sendEmail}>
                <Mail size={14} strokeWidth={1.8} /> <span>Email me</span>
              </button>
              <button className="btn btn--ghost" onClick={connect}>
                <Link2 size={14} strokeWidth={1.8} /> <span>Connect with me</span>
              </button>
              <button className="btn btn--ghost" onClick={resume}>
                <Download size={14} strokeWidth={1.8} /> <span>Download resume</span>
              </button>
            </div>
            <ul className="contact__info" data-reveal data-reveal-delay="0.28">
              {rows.map((r) => {
                const live = r.href && !isPlaceholder(r.value)
                return (
                  <li key={r.label}>
                    <small>{r.label}</small>
                    {live ? (
                      <a href={r.href} target={r.label === 'Email' ? undefined : '_blank'} rel="noopener noreferrer">
                        {r.label === 'Email' ? r.value : r.text}
                      </a>
                    ) : (
                      <span className={r.href ? 'is-placeholder' : ''}>{r.value}</span>
                    )}
                  </li>
                )
              })}
            </ul>
          </div>

          <div className="contact__stage" data-reveal data-reveal-delay="0.12">
            {webgl ? (
              <LazyCanvas tier={tier} camera={{ fov: 34, near: 0.1, far: 80, position: [0, 0.9, 9] }} fallback={<div className="stage-fallback"><i /></div>}>
                <ContactScene tier={tier} reduced={reduced} />
              </LazyCanvas>
            ) : (
              <div className="stage-fallback">
                <i />
              </div>
            )}
          </div>
        </div>
      </section>

      <footer className="footer">
        <span>
          {site.fullName.toUpperCase()} © {site.copyrightYear}
        </span>
        <span>{site.tagline}</span>
        <button onClick={() => scrollToId('hero')} aria-label="Back to top" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, font: 'inherit', letterSpacing: 'inherit', textTransform: 'inherit' }}>
          Back to top <ArrowUp size={14} strokeWidth={1.8} />
        </button>
      </footer>
    </>
  )
}
