// The extension is required: the prerenderer and the sitemap generator import
// this file directly with Node's ES module loader, which does not guess one
// the way Vite does.
import { site } from './content.js'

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
    title: 'Private Menopause & Metabolic Doctor, Newcastle | Kaya Reset',
    description:
      'GP-led menopause, midlife weight and longevity care with Dr Sarika Gorantyal. Online across the UK or face to face in Newcastle. Free 15-minute call.',
    // the home page is the one anyone should land on first; the rest sit a
    // step below it in the sitemap
    priority: '1.0',
  },
  {
    path: '/about',
    title: 'Dr Sarika Gorantyal, GP (MRCGP) | Kaya Reset Clinic',
    description:
      'Dr Sarika Gorantyal, MRCGP, is a GP with a Diploma in Lifestyle Medicine, offering menopause, metabolic and longevity care, online and in Newcastle.',
  },
  {
    path: '/menopause',
    title: 'Menopause & Perimenopause Doctor, Newcastle | Kaya Reset',
    description:
      'A 60-minute GP assessment for perimenopause and menopause symptoms with Dr Sarika Gorantyal, with a personal plan. Online or in Newcastle upon Tyne.',
  },
  {
    path: '/metabolic',
    title: 'Midlife Metabolic Health Doctor, Newcastle | Kaya Reset',
    description:
      'Doctor-led help with midlife weight change: assessment, blood tests and a personalised lifestyle plan with Dr Sarika Gorantyal. Online or in Newcastle.',
  },
  {
    path: '/longevity',
    title: 'Longevity & Preventative Health, Newcastle | Kaya Reset',
    description:
      'Advanced blood tests, a DEXA scan and optional VO2 max testing, with a personal plan from Dr Sarika Gorantyal, GP. For men and women, online or Newcastle.',
  },
  {
    path: '/fees',
    title: 'Fees: Menopause, Metabolic & Longevity Care | Kaya Reset',
    description:
      'Prices for menopause, metabolic, weight management and longevity assessments with Dr Sarika Gorantyal. Free 15-minute discovery call. Online or Newcastle.',
  },
  {
    path: '/contact',
    title: 'Contact & Location | Kaya Reset Clinic, Newcastle upon Tyne',
    description:
      'Book a free 15-minute discovery call, or see Dr Sarika Gorantyal at Great North Healthcare, Newcastle upon Tyne. Phone, email and map.',
    priority: 0.8,
    // Held back until there is a phone number to put on it. noindex keeps it
    // out of search while it is incomplete, and vite.config already drops any
    // noindex page from the sitemap, so filling in site.phone publishes it in
    // one move. See the note on `phone` in content.js.
    noindex: !site.phone,
  },
  {
    // Served by Apache for any address that does not exist. It is built like
    // every other page so it carries the real header and footer, but it is
    // kept out of the sitemap and tells search engines not to index it: a 404
    // is not a page anyone should arrive at from a search result.
    path: '/404',
    title: 'Page not found | Kaya Reset Clinic',
    description: 'That page could not be found. Links to menopause, metabolic and longevity care at Kaya Reset Clinic.',
    noindex: true,
  },
  {
    path: '/privacy',
    title: 'Privacy policy | Kaya Reset Clinic',
    description:
      'How Kaya Reset Clinic collects, uses and protects your personal and health information, and your rights under UK data protection law.',
  },
]

export const paths = pages.map((p) => p.path)
