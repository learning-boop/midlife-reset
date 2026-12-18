import Shot from './Shot'
import BookLink from './BookLink'
import { about } from '../data/content'
import FillText from './FillText'

// `priority` is a prop rather than a fixed choice because this block is shared.
// The home page renders it too, and those pages already mark their own lead
// photograph high priority; two high-priority images on one page compete and
// neither arrives sooner. So only the page where this image is the first
// large one passes it.
export default function About({ priority = false }) {
  return (
    <section className="founder" id="about">
      <div className="wrap">
        <div>
          <FillText>{about.title}</FillText>
          <blockquote>“{about.quote}”</blockquote>
          {about.body.map((p) => <p key={p}>{p}</p>)}
          <BookLink className="btn btn-white">{about.cta}</BookLink>
        </div>
        <Shot src={about.image} alt={about.imageAlt} priority={priority} />
      </div>
    </section>
  )
}
