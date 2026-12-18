import Shot from './Shot'
import { menopause as m } from '../data/content'
import FillText from './FillText'

// Both photographs are decorative and carry an empty alt: the headings beside
// them already say what the page is about, and neither woman should read as a
// patient of the clinic.
export default function Menopause() {
  return (
    <section className="menopause" id="menopause">
      <div className="wrap">
        <div className="narrow-head">
          <p className="kicker">{m.kicker}</p>
          {/* as="h1": this is the page's top heading and the page had no
              h1 at all — FillText renders an h2 by default. The
              wording is the client's and is untouched. */}
          <FillText as="h1">{m.title}</FillText>
          <p className="lede">{m.intro}</p>
        </div>

        <div className="page-lead">
          {/* The big picture in the first screen, so it is what Largest
              Contentful Paint is timing. Fetched eagerly and first;
              every other image on the page stays lazy. */}
          <Shot src={m.leadImage} alt="" priority />
        </div>

        <h2 className="sub">{m.stagesTitle}</h2>
        <div className="stages">
          {m.stages.map(([name, body]) => (
            <div className="stage" key={name} data-reveal>
              <h3>{name}</h3>
              <p>{body}</p>
            </div>
          ))}
        </div>

        <h2 className="sub">{m.symptomsTitle}</h2>
        <p className="lede">{m.symptomsIntro}</p>
        <ul className="symptoms">
          {m.symptoms.map((s) => <li key={s}>{s}</li>)}
        </ul>

        <div className="care">
          <div className="page-split">
            <div>
              <h2 className="sub">{m.careTitle}</h2>
              <p className="lede">{m.careIntro}</p>
              <h3 className="sub-sm">{m.optionsTitle}</h3>
              <div className="cols-2">
                {m.options.map(([t, b]) => (
                  <div key={t} data-reveal><h4>{t}</h4><p>{b}</p></div>
                ))}
              </div>
            </div>
            <Shot src={m.careImage} alt="" wrapClass="split-shot" />
          </div>

          <h3 className="sub-sm">{m.expectTitle}</h3>
          <ol className="expect">
            {m.expect.map(([t, b]) => (
              <li key={t}><strong>{t}</strong> — {b}</li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}

