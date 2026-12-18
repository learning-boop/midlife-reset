import { fees, site } from '../data/content'
import BookLink from './BookLink'
import Img from './Img'
import SiteLink from './SiteLink'
import FillText from './FillText'

// The page follows the copy's own argument: choose from the table, take the
// free call, then read the service in full. The detail cards carry no booking
// button of their own — "Every service starts with a free discovery call", so
// a button sending someone straight to a paid booking would contradict the
// page it sits on. The discovery call is the only thing bookable here.

function Card({ item }) {
  return (
    <article className={`fee${item.popular ? ' pop' : ''}`} data-reveal>
      <div className="fee-body">
        {item.eyebrow && <p className="fee-eyebrow">{item.eyebrow}</p>}

        <div className="fee-top">
          <h3>{item.name}</h3>
          {item.price && <div className="price">{item.price}</div>}
        </div>

        {/* An earlier price shown beside the current one, and a short line of
            conditions under it. No fee uses either at the moment — the
            introductory price they were added for has been withdrawn — but
            they stay so a future one can be set in the content file alone. */}
        {item.priceWas && <p className="fee-was">{item.priceWas}</p>}
        {item.meta && <div className="fee-meta">{item.meta}</div>}
        {item.lede && <p className="fee-lede">{item.lede}</p>}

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

        {item.note && <p className="fee-note">{item.note}</p>}

        {/* One link from a price to the page that explains what it buys. The
            price cards were the only place on the site describing a service
            with no way through to its own page. */}
        {item.link && (
          <p className="fee-link">
            <SiteLink href={item.link[0]}>{item.link[1]} →</SiteLink>
          </p>
        )}
        {item.callout && <p className="fee-callout">{item.callout}</p>}
      </div>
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

        {/* A real table, so a screen reader announces each cell against its
            column heading. Below 760px the headings are hidden and each row
            is restacked as its own block by CSS: five services across four
            columns cannot be read on a phone, and a sideways-scrolling table
            is worse than no table. */}
        <h2 className="fee-group">{fees.compareTitle}</h2>
        <table className="fee-compare">
          <thead>
            <tr>
              {fees.compareHead.map((h) => <th key={h} scope="col">{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {fees.compare.map((c) => (
              <tr key={c.service}>
                <th scope="row">
                  {c.service}
                  <span className="fc-price">{c.price}</span>
                </th>
                <td data-label={fees.compareHead[1]}>{c.bestFor}</td>
                <td data-label={fees.compareHead[2]}>{c.included}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="fee-compare-note">{fees.compareNote}</p>

        <h2 className="fee-group">{fees.startTitle}</h2>
        <article className="fee fee-discovery">
          <div className="fee-body">
            <div className="fee-top">
              <h3>{fees.discovery.name}</h3>
              <div className="price">{fees.discovery.price}</div>
            </div>
            <div className="fee-meta">{fees.discovery.meta}</div>
            <p>{fees.discovery.body}</p>
          </div>
          <BookLink className="btn btn-plum fee-cta">{fees.discovery.cta}</BookLink>
        </article>

        <h2 className="fee-group">{fees.itemsTitle}</h2>
        <div className="fee-list">
          {fees.items.map((f) => <Card key={f.name} item={f} />)}
        </div>

        <h2 className="fee-group">{fees.extrasTitle}</h2>
        <div className="fee-list">
          {fees.extras.map((f) => <Card key={f.name} item={f} />)}
        </div>

        <h2 className="fee-group">{fees.bloodTitle}</h2>
        <p className="fee-prose">{fees.bloodBody}</p>

        <h2 className="fee-group">{fees.bookingTitle}</h2>
        <ul className="fee-booking">
          {fees.booking.map(([lead, rest]) => (
            <li key={lead}><strong>{lead}</strong>{rest ? ` ${rest}` : ''}</li>
          ))}
        </ul>

        {/* The platform virtual appointments are booked on, and the practice
            the face-to-face ones are held at. The copy above says Newcastle
            upon Tyne without naming either; both were asked for by name, so
            they stay here as the detail under it. */}
        <p className="booked-via">
          {fees.bookedVia}
          <Img src="/images/helfy.png" alt="helfy by The Wellbeing Doctors" />
        </p>
        <p className="seen-at">
          {fees.seenAt}{' '}
          <a href={site.clinicUrl} target="_blank" rel="noopener noreferrer">
            {site.clinic}
          </a>
          , {site.clinicCity}.
        </p>

        <div className="cta-pair">
          <BookLink className="btn btn-plum">{fees.bookingCta}</BookLink>
        </div>
      </div>
    </section>
  )
}
