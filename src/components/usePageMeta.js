import { useEffect, useRef } from 'react'
import schemaFor from '../data/schema'

// With one index.html serving every route, the title and description in it
// belong to the home page. Each other page sets its own here, as the route
// mounts, so a browser tab, a bookmark and a shared link still name the page
// the reader is actually on.
//
// Alongside those it sets a canonical address and the Open Graph and Twitter
// tags. None of this adds any wording: the card a link draws is built from the
// same title and description the page already has.
//
// The link preview is the reason Open Graph matters here. WhatsApp, LinkedIn,
// Instagram and iMessage read the HTML and never run scripts, so until the
// pages are prerendered they will keep showing the home page's card for every
// address. The tags are written anyway, so that the day the pages are
// prerendered the previews come right with them, and so that anything which
// does execute scripts gets the correct card today.
//
// Worth knowing: a crawler that does not run JavaScript sees only what is in
// index.html. That includes the AI crawlers — GPTBot, PerplexityBot and the
// rest — which is why prerendering, not this hook, is the real fix.

const SITE_URL = 'https://kayaresetclinic.co.uk'

// A tag is found by the attribute that identifies it, then created once and
// reused. Open Graph uses `property`, Twitter and the description use `name`;
// mixing the two up leaves a second, duplicate tag on the page.
function setMeta(key, attr, content) {
  if (!content) return
  let tag = document.head.querySelector(`meta[${attr}="${key}"]`)
  if (!tag) {
    tag = document.createElement('meta')
    tag.setAttribute(attr, key)
    document.head.appendChild(tag)
  }
  tag.setAttribute('content', content)
}

function setCanonical(href) {
  let tag = document.head.querySelector('link[rel="canonical"]')
  if (!tag) {
    tag = document.createElement('link')
    tag.setAttribute('rel', 'canonical')
    document.head.appendChild(tag)
  }
  tag.setAttribute('href', href)
}

export default function usePageMeta(title, description, { noindex = false } = {}) {
  // Moving between pages here never reloads the document, so the tag manager's
  // own pageview — which fires once, when the document loads — would count the
  // first page a visitor landed on and nothing after it. Someone who arrives
  // on the home page and reads three more would register as one view of one
  // page. A route change pushes an event instead, carrying the address and
  // title the visitor is actually on, so a pageview tag in the container can
  // fire on it. The first render is skipped: the document load already counted
  // that one, and counting it twice is worse than not counting it.
  const settled = useRef(false)

  useEffect(() => {
    if (title) document.title = title
    setMeta('description', 'name', description)

    // A noindex page says so in the page itself as well as being left out of
    // the sitemap. The sitemap is an invitation; this is the instruction.
    const robots = document.head.querySelector('meta[name="robots"]')
    if (noindex) setMeta('robots', 'name', 'noindex, follow')
    else if (robots) robots.remove()

    // The address without a query string or a hash: those identify a place on
    // the page or where a visitor came from, not a different page, and a
    // canonical that carries them splits one page into many in an index.
    const url = SITE_URL + window.location.pathname
    setCanonical(url)

    setMeta('og:url', 'property', url)
    setMeta('og:type', 'property', 'website')
    setMeta('og:site_name', 'property', 'Kaya Reset Clinic')
    setMeta('og:locale', 'property', 'en_GB')
    setMeta('og:title', 'property', title)
    setMeta('og:description', 'property', description)
    setMeta('og:image', 'property', SITE_URL + '/images/dr-sarika-seated.jpg')
    // Without this the card is a thumbnail beside the text rather than a
    // picture above it, which is the difference between a link that is noticed
    // in a feed and one that is not.
    setMeta('twitter:card', 'name', 'summary_large_image')
    setMeta('twitter:title', 'name', title)
    setMeta('twitter:description', 'name', description)
    setMeta('twitter:image', 'name', SITE_URL + '/images/dr-sarika-seated.jpg')

    // Structured data for the page. Written here rather than in index.html so
    // each route gets its own, and so the prerenderer bakes it into that
    // page's HTML — a crawler that runs no JavaScript still reads it.
    //
    // The blocks this hook owns are marked, so switching route replaces them
    // and leaves anything else on the page alone.
    document.head.querySelectorAll('script[data-kaya-schema]').forEach((el) => el.remove())
    for (const block of schemaFor(window.location.pathname)) {
      const el = document.createElement('script')
      el.type = 'application/ld+json'
      el.setAttribute('data-kaya-schema', '')
      el.textContent = JSON.stringify(block)
      document.head.appendChild(el)
    }

    if (settled.current) {
      window.dataLayer = window.dataLayer || []
      window.dataLayer.push({
        event: 'spa_pageview',
        page_path: window.location.pathname,
        page_title: title,
      })
    }
    settled.current = true
  }, [title, description, noindex])
}
