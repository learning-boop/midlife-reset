import { faqs } from '../data/content'
import FillText from './FillText'
import Disclosure from './Disclosure'

export default function Faq() {
  return (
    <section className="faq" id="faq">
      <div className="wrap">
        <p className="kicker">Frequently Asked Questions</p>
        <FillText>Common questions before you get started</FillText>
        <div className="faq-list">
          {faqs.map(([q, a], i) => (
            // The question is a heading, because it is one: it labels the
            // answer beneath it. Marked up as a span it read as body text, so
            // an assistant quoting the page had nothing to tell it where one
            // question ended and the next began. An h3 sits correctly under
            // the section's own h2. The animation spans inside are untouched,
            // and .faq-h in the stylesheet makes the h3 look exactly as the
            // span did.
            <Disclosure
              key={q}
              defaultOpen={i === 0}
              summary={
                <h3 className="faq-h">
                  <FillText as="span" className="faq-q">{q}</FillText>
                </h3>
              }
            >
              <p>{a}</p>
            </Disclosure>
          ))}
        </div>
      </div>
    </section>
  )
}
