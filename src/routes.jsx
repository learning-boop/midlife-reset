import App from './App'
import AboutPage from './AboutPage'
import MenopausePage from './MenopausePage'
import MetabolicPage from './MetabolicPage'
import LongevityPage from './LongevityPage'
import FeesPage from './FeesPage'
import PrivacyPage from './PrivacyPage'
import ContactPage from './ContactPage'
import NotFoundPage from './NotFoundPage'
import { pages } from './data/pages'

// What renders at each address. The addresses themselves, with the title and
// description each page sets for itself, live in data/pages.js — plain data
// with no JSX in it, so the sitemap generator and the prerenderer can read the
// same list rather than keeping copies that drift.
const elements = {
  '/': <App />,
  '/about': <AboutPage />,
  '/menopause': <MenopausePage />,
  '/metabolic': <MetabolicPage />,
  '/longevity': <LongevityPage />,
  '/fees': <FeesPage />,
  '/privacy': <PrivacyPage />,
  '/contact': <ContactPage />,
  '/404': <NotFoundPage />,
}

export const routes = pages.map((page) => {
  const element = elements[page.path]
  // Loudly, at build time. A page declared in data/pages.js with no component
  // here would otherwise reach the sitemap and the prerenderer — telling
  // Google about an address that renders nothing.
  if (!element) {
    throw new Error(
      `routes.jsx: no component for "${page.path}". Add one to the elements map above.`
    )
  }
  return { ...page, element }
})
