// Every page of the site, in one list — the single place a page is declared.
//
// Three things used to keep their own copy of this list: the router, the
// sitemap generator in vite.config.js and the prerenderer in scripts. Adding a
// page meant remembering all three, and forgetting one failed quietly: the
// page would work in a browser while being left out of the sitemap, or served
// with the home page's title to everything that does not run JavaScript. Both
// are the sort of fault nobody notices for months.
//
// So this file holds no JSX and imports nothing. That is deliberate: Node runs
// vite.config.js and the prerender script directly, and neither can read a
// file containing JSX. Plain data can be read by all three.
//
// To add a page:
//   1. add an entry here,
//   2. add its component to the lookup in routes.jsx.
// The sitemap, the prerenderer and the router all follow. routes.jsx throws at
// build time if step 2 is missed, rather than letting a dead route ship.

export const pages = [
  {
    path: '/',
    title: 'Kaya Reset Clinic | Metabolic Health, Menopause Support & Longevity | Dr Sarika Gorantyal',
    description:
      'Doctor-led care for metabolic health, weight, perimenopause and menopause support, and longevity with Dr Sarika Gorantyal, Lifestyle Medicine & Longevity Doctor. Virtual and face-to-face consultations.',
    // the home page is the one anyone should land on first; the rest sit a
    // step below it in the sitemap
    priority: '1.0',
  },
  {
    path: '/about',
    title: 'Dr Sarika Gorantyal | Kaya Reset Clinic',
    description:
      'Dr Sarika Gorantyal, GP, on her own experience of surgical menopause at 44 and the doctor-led approach to longevity, lifestyle medicine and menopause care that came out of it. Qualifications and accreditation.',
  },
  {
    path: '/menopause',
    title: 'Menopause & perimenopause care | Kaya Reset Clinic',
    description:
      'Symptom-led assessment and a personalised plan for perimenopause and menopause — sleep, mood, energy, focus and weight. Doctor-led, virtual or face to face.',
  },
  {
    path: '/metabolic',
    title: 'Metabolic health in midlife women | Kaya Reset Clinic',
    description:
      'A medical, whole-picture approach to midlife weight change, looking beyond calories to the hormonal and metabolic factors behind it, with blood tests and a personalised plan.',
  },
  {
    path: '/longevity',
    title: 'Longevity care for men and women | Kaya Reset Clinic',
    description:
      'Advanced blood panel, DEXA scan and optional VO2 max testing, with a personalised plan to protect your heart, metabolic, muscle and bone health.',
  },
  {
    path: '/fees',
    title: 'Fees | Kaya Reset Clinic',
    description:
      'Fees for consultations, the Weight & Metabolic Health Programme and the Longevity Assessment with Dr Sarika Gorantyal, including the cancellation policy. Appointments virtually or face to face.',
  },
  {
    path: '/privacy',
    title: 'Privacy policy | Kaya Reset Clinic',
    description:
      'How Kaya Reset Clinic collects, uses and protects your personal and health information, the lawful basis for it, who it is shared with and your rights under UK data protection law.',
  },
]

export const paths = pages.map((p) => p.path)
