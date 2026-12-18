import { testimonials } from '../data/content'

/* A figure, not a div. The name belongs to the quote, and figcaption is the
   one element that tells a screen reader so; a <p> underneath would just be
   loose text that happens to sit nearby.

   The large opening mark is decoration laid over punctuation the sentence
   already carries, so it is hidden from assistive technology rather than
   announced a second time. */
export default function Testimonial() {
  const { kicker, items } = testimonials
  if (!items.length) return null

  return (
    <section className="quote-band" aria-label="What patients say">
      <div className="wrap">
        <p className="kicker">{kicker}</p>
        {items.map((t) => (
          <figure className="quote-fig" key={t.name} data-reveal>
            <span className="quote-mark" aria-hidden="true">&ldquo;</span>
            <blockquote>&ldquo;{t.quote}&rdquo;</blockquote>
            <figcaption>&mdash; {t.name}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}
