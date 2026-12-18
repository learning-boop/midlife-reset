import { contact, site } from '../data/content'
import BookLink from './BookLink'
import SiteLink from './SiteLink'
import { useState } from 'react'

// The map is not here when the page loads. Google's embed sets cookies the
// moment it is fetched, and a map nobody has asked to see is not something a
// visitor has agreed to — the consent banner would be asking permission while
// the page had already gone ahead. A button, and the iframe is built on the
// click that asks for it.
function Map() {
  const [shown, setShown] = useState(false)
  const { mapQuery, mapTitle, mapButton } = contact.place

  if (shown) {
    return (
      <div className="map">
        <iframe
          src={`https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&output=embed`}
          title={mapTitle}
          width="100%"
          height="320"
          style={{ border: 0 }}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>
    )
  }

  return (
    <div className="map">
      <button type="button" onClick={() => setShown(true)}>{mapButton}</button>
    </div>
  )
}

export default function Contact() {
  const [ways, place] = [contact.ways, contact.place]

  return (
    <>
      <section className="contact-hero">
        <div className="wrap">
          <h1>{contact.title}</h1>
          <p className="lede">{contact.lead}</p>
          <BookLink>{contact.cta}</BookLink>
        </div>
      </section>

      <section className="contact-grid-wrap">
        <div className="wrap contact-grid">
          <div>
            <h2>{ways.heading}</h2>
            <ul>
              <li>
                <strong>Free discovery call:</strong>{' '}
                <BookLink className="plain">choose a time</BookLink>
              </li>
              <li>
                <strong>Online appointments:</strong> booked and held on helfy.{' '}
                <a href="https://app.helfylabs.com/clinic?teamToken=0624C2"
                   target="_blank" rel="noopener">Book on helfy</a>
              </li>
              <li>
                <strong>Face to face in Newcastle:</strong> at{' '}
                <a href="https://gnhealth.co.uk/" target="_blank" rel="noopener">
                  Great North Healthcare
                </a>, booked after your discovery call.
              </li>
            </ul>

            <h2>{contact.reach.heading}</h2>
            <ul>
              {/* The phone line appears with the number and not before: a
                  contact page listing a blank or placeholder telephone is
                  worse than one that simply does not mention the phone. */}
              {site.phone && (
                <li>Phone: <a href={`tel:${site.phone}`}>{site.phoneDisplay}</a></li>
              )}
              {site.email && (
                <li>Email: <a href={`mailto:${site.email}`}>{site.email}</a></li>
              )}
              {site.whatsapp && (
                <li>
                  WhatsApp:{' '}
                  <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noopener">
                    send a WhatsApp message
                  </a>
                </li>
              )}
            </ul>
          </div>

          <div>
            <h2>{place.heading}</h2>
            {/* A real <address>, because this is the clinic's own address and
                that is what the element is for. Its browser default italic is
                turned off in the stylesheet rather than here. */}
            <address>
              {place.lines.map((line, i) => (
                <span key={line}>{line}{i < place.lines.length - 1 && <br />}</span>
              ))}
            </address>
            <Map />
            <p>
              <a href={place.mapLink} target="_blank" rel="noopener">{place.openInMaps}</a>
            </p>
          </div>
        </div>
      </section>

      <section className="urgent">
        <div className="wrap">
          <p><strong>{contact.urgentLead}</strong> {contact.urgent}</p>
        </div>
      </section>
    </>
  )
}
