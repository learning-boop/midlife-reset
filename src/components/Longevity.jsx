import Shot from './Shot'
import { longevity as l } from '../data/content'
import FillText from './FillText'

// Both photographs are decorative with an empty alt. This section sits on the
// dark green, so its reveal curtain is set to match in the stylesheet.
export default function Longevity() {
  return (
    <section className="longevity" id="longevity">
      <div className="wrap">
        <div className="narrow-head">
          <p className="kicker">{l.kicker}</p>
          {/* as="h1": this is the page's top heading and the page had no
              h1 at all — FillText renders an h2 by default. The
              wording is the client's and is untouched. */}
          <FillText as="h1">{l.title}</FillText>
          <p className="lede">{l.intro}</p>
        </div>

        <div className="page-lead">
          {/* The big picture in the first screen, so it is what Largest
              Contentful Paint is timing. Fetched eagerly and first;
              every other image on the page stays lazy. */}
          <Shot src={l.leadImage} alt="" priority />
        </div>

        <h2 className="sub">{l.shapesTitle}</h2>
        <div className="cols-2">
          {l.shapes.map(([t, b]) => (
            <div key={t} data-reveal><h3>{t}</h3><p>{b}</p></div>
          ))}
        </div>

        <div className="page-split">
          <div>
            <h2 className="sub">{l.midlifeTitle}</h2>
            <p className="lede">{l.midlifeBody}</p>
          </div>
          <Shot src={l.midlifeImage} alt="" wrapClass="split-shot" />
        </div>

        <h2 className="sub">{l.includesTitle}</h2>
        <ol className="assess">
          {l.includes.map(([t, b]) => (
            <li key={t} data-reveal><h3>{t}</h3><p>{b}</p></li>
          ))}
        </ol>
        <p className="note-line">{l.optional}</p>
      </div>
    </section>
  )
}

