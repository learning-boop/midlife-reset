import Shot from './Shot'
import { metabolic as m } from '../data/content'
import FillText from './FillText'

// Both photographs are decorative with an empty alt: the headings beside them
// already say what the page is about.
export default function Metabolic() {
  return (
    <section className="metabolic" id="metabolic">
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

        <h2 className="sub">{m.changesTitle}</h2>
        <div className="cols-2">
          {m.changes.map(([t, b]) => (
            <div key={t} data-reveal><h3>{t}</h3><p>{b}</p></div>
          ))}
        </div>
        <p className="note-line">{m.changesNote}</p>

        <h2 className="sub">{m.testsTitle}</h2>
        <p className="lede">{m.testsIntro}</p>
        <ul className="symptoms">
          {m.tests.map((t) => <li key={t}>{t}</li>)}
        </ul>
        <p className="note-line">{m.testsNote}</p>

        <h2 className="sub">{m.approachTitle}</h2>
        <p className="lede">{m.approachBody}</p>

        <div className="page-split">
          <div>
            <h2 className="sub">{m.includesTitle}</h2>
            <ol className="expect">
              {m.includes.map(([t, b]) => (
                <li key={t}><strong>{t}</strong> — {b}</li>
              ))}
            </ol>
            <p className="note-line">{m.outro}</p>
          </div>
          <Shot src={m.planImage} alt="" wrapClass="split-shot" />
        </div>

        <div className="sa-panel" data-reveal>
          <p className="kicker">{m.southAsian.kicker}</p>
          <h2>{m.southAsian.title}</h2>
          <p>{m.southAsian.body}</p>
        </div>
      </div>
    </section>
  )
}

