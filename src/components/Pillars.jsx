import Img from './Img'
import FillText from './FillText'
import { lifestyleMedicine, pillars } from '../data/content'

// The definition comes before the six pillars, not after. "What is lifestyle
// medicine?" ends by naming the six areas, so it reads straight into the
// heading and the cards that set them out one by one. The other way round,
// the reader met the pillars first and the explanation arrived as a footnote
// to something they had already been shown.
export default function Pillars() {
  return (
    <section className="pillars" id="lifestyle">
      <div className="wrap">
        <div className="lm-panel" data-reveal>
          <h3>{lifestyleMedicine.title}</h3>
          <p>{lifestyleMedicine.body}</p>
        </div>
        <div className="pillars-head center">
          <p className="kicker">{pillars.kicker}</p>
          <FillText>{pillars.title}</FillText>
          <p className="lede">{pillars.intro}</p>
        </div>
        <div className="six">
          {pillars.items.map(([title, body, image], i) => (
            <article key={title} data-reveal>
              <div className="six-img">
                <Img src={image} alt="" />
                <span className="ico">{String(i + 1).padStart(2, '0')}</span>
              </div>
              <h3>{title}</h3>
              <p>{body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
