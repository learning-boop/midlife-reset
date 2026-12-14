import SiteLink from './SiteLink'
import BookLink from './BookLink'

// The page Apache serves for an address that does not exist.
//
// It used to serve the home page instead, with a 200 beside it, which is worse
// than it sounds: a visitor following a stale link lands somewhere that looks
// like success and has to work out for themselves that their page is gone, and
// a search engine is told that every mistyped address is a real page worth
// keeping. One site can be indexed as thousands that way.
export default function NotFound() {
  return (
    <section className="legal">
      <div className="wrap">
        <p className="kicker">404</p>
        <h1>Sorry, we can’t find that page</h1>
        <p className="lede">
          The link may be out of date, or the address may have a typo.
          These pages may help:
        </p>

        <ul className="related-list">
          <li><SiteLink href="/menopause">Menopause and perimenopause care</SiteLink></li>
          <li><SiteLink href="/metabolic">Midlife metabolic health</SiteLink></li>
          <li><SiteLink href="/longevity">Longevity care</SiteLink></li>
          <li><SiteLink href="/articles">Articles</SiteLink></li>
          <li><SiteLink href="/fees">Fees</SiteLink></li>
        </ul>

        <p style={{ marginTop: '32px' }}>
          <BookLink className="btn">Book a free 15-minute call</BookLink>
        </p>
      </div>
    </section>
  )
}
