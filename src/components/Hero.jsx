import { forwardRef } from 'react'
import Img from './Img'
import BookLink from './BookLink'
import useTypewriter from './useTypewriter'
import { hero } from '../data/content'

// The longest phrase sizes the rotating line, so the heading reserves exactly the
// height it needs at any viewport and the buttons below never shift as it cycles.
const longestTail = hero.tail.reduce((a, b) => (b.length > a.length ? b : a))

// Dr Sarika's portrait alongside the copy, as it was before the montage took the
// column. The montage now runs full-bleed in the middle of the page instead.
//
// The portrait is the page's largest-contentful paint, so it loads eagerly at
// high priority rather than lazily like every other photograph here.
const Hero = forwardRef(function Hero(_, ref) {
  const tail = useTypewriter(hero.tail)
  return (
    <section className="hero" id="top" ref={ref}>
      <div className="hero-grid">
        <div className="hero-copy">
          <p className="kicker">{hero.kicker}</p>
          <h1>
            {hero.lead}{' '}
            <span className="rot-wrap">
              {/* The sizer reserves the width of the longest phrase so the line
                  never reflows as it cycles. Its text used to sit here as a real
                  child, which meant the <h1> read, to anything that extracts text
                  rather than honouring aria-hidden, as "…for midlife and
                  beyond.led by a doctor." — the sizer's phrase run straight into
                  the typed one. Search engines do exactly that, so the page's
                  single most important heading was nonsense to them.

                  The phrase now arrives as an attribute and is drawn by CSS
                  content, which reserves the same width to the pixel but is not
                  part of the heading's text. The words are unchanged. */}
              <span className="rot-size" aria-hidden="true" data-longest={longestTail} />
              <span className="hero-tail rot">{tail}</span>
            </span>
          </h1>
          <p className="hero-intro">{hero.intro}</p>
          <div className="hero-actions">
            <BookLink className="btn btn-white">{hero.primary}</BookLink>
            <a className="btn btn-hero-ghost" href="#services">{hero.secondary} →</a>
          </div>
          <div className="trust">
            {hero.trust.map(([lead, strong, tail]) => (
              <span key={strong}>
                {lead && `${lead} `}<b>{strong}</b>{tail && ` ${tail}`}
              </span>
            ))}
          </div>
        </div>
        <div className="hero-photo">
          <Img src={hero.image} alt={hero.imageAlt} loading="eager" fetchpriority="high" />
        </div>
      </div>
    </section>
  )
})
export default Hero
