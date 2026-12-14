import SiteLink from './SiteLink'

// Links between the service pages, in the body of the page rather than only in
// the menus.
//
// The three service pages reached each other through the header and footer and
// nowhere else. Those menus are on every page, so a search engine learns
// nothing from them about which pages belong together — a link inside the
// content does, and it gives a reader who has just finished the page somewhere
// obvious to go next.
//
// The page never links to itself: a self-link says nothing and reads oddly.
const ALL = [
  ['/menopause', 'Menopause and perimenopause care with a GP'],
  ['/metabolic', 'Midlife metabolic health: weight change, insulin resistance and energy'],
  ['/longevity', 'Longevity care: advanced blood tests, a DEXA scan and a personal plan'],
  ['/about', 'About Dr Sarika Gorantyal, GP'],
  ['/fees', 'Fees and what each appointment includes'],
]

export default function RelatedCare({ current }) {
  return (
    <section className="related-care">
      <div className="wrap">
        <h2>Related care</h2>
        <ul>
          {ALL.filter(([href]) => href !== current).map(([href, label]) => (
            <li key={href}><SiteLink href={href}>{label}</SiteLink></li>
          ))}
        </ul>
      </div>
    </section>
  )
}
