import { useEffect, useRef, useState } from 'react'
import Logo from './Logo'
import BookLink from './BookLink'
import { nav, site } from '../data/content'
import SiteLink from './SiteLink'

export default function Header() {
  const [open, setOpen] = useState(false)
  const [hidden, setHidden] = useState(false)
  const last = useRef(0)

  // Retreats on the way down and comes straight back on the way up. Never
  // hides while the menu is open, or near the top where it belongs on screen.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    const read = () => {
      frame = 0
      const y = window.scrollY
      const down = y > last.current
      if (y < 140) setHidden(false)
      else if (Math.abs(y - last.current) > 6) setHidden(down)
      last.current = y
    }
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(read) }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => { window.removeEventListener('scroll', onScroll); if (frame) cancelAnimationFrame(frame) }
  }, [])

  useEffect(() => { if (open) setHidden(false) }, [open])

  return (
    <header className={hidden && !open ? 'is-tucked' : ''}>
      <div className="wrap nav">
        <Logo />
        {/* Home is left out of this row and kept in the burger menu. The
            wordmark to its left already links to /#top — the same address —
            so on a wide screen it was the same link twice, and the 40px it
            took is what lets the third booking button fit. The header's wrap
            is capped at 1180px, so no screen is wide enough to hold all of
            Home, seven links and three buttons. */}
        <nav className="nav-links">
          {nav.filter((n) => n.href !== '/#top' && !n.burgerOnly).map((n) => (
            <SiteLink key={n.label} href={n.href}>
              {n.label}
            </SiteLink>
          ))}
        </nav>
        {/* Three ways in: virtual on helfy, face to face at the practice that
            holds them, and the free call for anyone still deciding. All three
            leave for another site, which is why all three are BookLinks. */}
        <div className="nav-cta">
          {/* Both lengths, one hidden by width — the same trick the sticky
              bar uses. Below 1360px the row has no spare width at all, and
              the nav labels being readable matters more than this button
              spelling itself out. */}
          <BookLink href={site.appointmentUrl} className="btn btn-ghost">
            <span className="lbl-full">Virtual consultation</span>
            <span className="lbl-tight">Virtual</span>
          </BookLink>
          <BookLink href={site.clinicUrl} className="btn btn-ghost" title={site.ctaFaceToFaceTitle}>
            {site.ctaFaceToFace}
          </BookLink>
          <BookLink>Discovery call</BookLink>
        </div>
        <button className="burger" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          <span /><span /><span />
        </button>
      </div>
      <div className={`mobile-menu${open ? ' open' : ''}`}>
        {nav.map((n) => (
          <SiteLink key={n.label} href={n.href} onClick={() => setOpen(false)}>{n.label}</SiteLink>
        ))}
        <BookLink style={{ marginTop: 16, width: '100%' }} onClick={() => setOpen(false)}>Book a discovery call</BookLink>
        <BookLink href={site.appointmentUrl} className="btn btn-ghost" style={{ marginTop: 10, width: '100%' }} onClick={() => setOpen(false)}>Book a virtual consultation</BookLink>
        <BookLink href={site.clinicUrl} className="btn btn-ghost" style={{ marginTop: 10, width: '100%' }} title={site.ctaFaceToFaceTitle} onClick={() => setOpen(false)}>{site.ctaFaceToFaceLong}</BookLink>
      </div>
    </header>
  )
}
