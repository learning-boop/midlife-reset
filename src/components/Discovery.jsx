import Shot from './Shot'
import BookLink from './BookLink'
import { discovery } from '../data/content'
import FillText from './FillText'

// `priority` is a prop rather than a fixed choice because this block is shared.
// The home page and the three service pages renders it too, and those pages already mark their own lead
// photograph high priority; two high-priority images on one page compete and
// neither arrives sooner. So only the page where this image is the first
// large one passes it.
export default function Discovery({ priority = false }) {
  return (
    <section className="disc" id="discovery">
      <div className="wrap">
        <div>
          <p className="kicker">{discovery.kicker}</p>
          <FillText>{discovery.title}</FillText>
          <p className="lede">{discovery.intro}</p>
          <ul>{discovery.bullets.map((b) => <li key={b}><span className="check">✓</span>{b}</li>)}</ul>
          <div className="row">
            <BookLink>{discovery.cta}</BookLink>
            <a className="btn btn-ghost" href="#faq">Read the FAQs</a>
          </div>
        </div>
        <Shot src={discovery.image} alt={discovery.imageAlt} priority={priority} />
      </div>
    </section>
  )
}
