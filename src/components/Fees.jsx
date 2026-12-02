import { fees, site } from '../data/content'
import BookLink from './BookLink'
import FillText from './FillText'

// Two groups: the four assessments and the programme somebody is choosing
// between, then the shorter consultations and the notes on ongoing care and
// investigations, which answer questions rather than compete for the decision.
//
// Each card carries its own button. The data names a destination rather than
// an address — see the note above `fees` in data/content.js — and this is the
// one place those names become links, so changing a booking platform is still
// a single edit in `site`.
const hrefFor = {
  discovery: site.bookingUrl,
  appointment: site.appointmentUrl,
  enquire: site.email ? `mailto:${site.email}` : site.bookingUrl,
}

function Card({ item, reveal }) {
  const href = hrefFor[item.ctaKind] || site.bookingUrl
  return (
    <article className={`fee${item.popular ? ' pop' : ''}`} {...(reveal ? { 'data-reveal': '' } : {})}>
      {/* Everything above the button sits in here and takes the spare height,
          so the buttons line up across a row however much text is above them.
          Giving the button an auto top margin instead would collapse the gap
          above it on the cards whose text already fills the card. */}
      <div className="fee-body">
      {item.eyebrow && <p className="fee-eyebrow">{item.eyebrow}</p>}

      <div className="fee-top">
        <h3>{item.name}</h3>
        {item.price && <div className="price">{item.price}</div>}
      </div>

      {/* the standing price, kept beside the introductory one rather than
          replaced by it, so nobody is surprised later */}
      {item.priceWas && <p className="fee-was">{item.priceWas}</p>}
      {item.meta && <div className="fee-meta">{item.meta}</div>}

      {item.body && <p>{item.body}</p>}
      {item.body2 && <p>{item.body2}</p>}

      {item.ideal && (
        <>
          <h4 className="fee-sub">{item.idealTitle}</h4>
          <ul className="fee-inc fee-ideal">
            {item.ideal.map((i) => <li key={i}>{i}</li>)}
          </ul>
        </>
      )}

      {item.list && (
        <>
          {item.listTitle && <h4 className="fee-sub">{item.listTitle}</h4>}
          <ul className="fee-inc">
            {item.list.map((i) => <li key={i}>{i}</li>)}
          </ul>
        </>
      )}

      {item.focus && (
        <>
          <h4 className="fee-sub">{item.focusTitle}</h4>
          <ul className="fee-inc">
            {item.focus.map((i) => <li key={i}>{i}</li>)}
          </ul>
        </>
      )}

      {item.note && <p className="fee-note">{item.note}</p>}
      </div>

      {/* Pushed to the bottom by the card's own grid, so the buttons line up
          across a row however much text sits above them. The one card without
          a button is the note on investigations, which nobody books. */}
      {item.cta && (
        <BookLink href={href} className={`btn ${item.popular ? 'btn-white' : 'btn-plum'} fee-cta`}>
          {item.cta}
        </BookLink>
      )}
    </article>
  )
}

export default function Fees() {
  return (
    <section className="fees" id="fees">
      <div className="wrap">
        <div className="narrow-head">
          <p className="kicker">{fees.kicker}</p>
          <FillText as="h1">{fees.title}</FillText>
          <p className="lede">{fees.intro}</p>
        </div>

        <div className="fee-list">
          {fees.items.map((f) => <Card key={f.name} item={f} reveal />)}
        </div>

        <h2 className="fee-group">{fees.extrasTitle}</h2>
        <div className="fee-list fee-list-extras">
          {fees.extras.map((f) => <Card key={f.name} item={f} reveal />)}
        </div>

        {/* Where each kind of appointment actually happens. The standfirst
            says both are available; this says where, which is the question
            anyone weighing a face-to-face appointment asks next. */}
        <p className="booked-via">
          {fees.bookedVia}
          <img src="/images/helfy.png" alt="helfy by The Wellbeing Doctors" />
        </p>
        <p className="seen-at">
          {fees.seenAt}{' '}
          <a href={site.clinicUrl} target="_blank" rel="noopener noreferrer">
            {site.clinic}
          </a>
          , {site.clinicCity}.
        </p>
      </div>
    </section>
  )
}
