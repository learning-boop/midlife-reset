import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { copyFileSync, existsSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

// The one place the live address is written down. Everything else in the build
// is address-agnostic — no canonical tags, no absolute links — but a sitemap
// has to give whole URLs, so it needs telling. Move the site and change this.
const SITE_URL = 'https://kayaresetclinic.co.uk'

// Keep in step with the routes in src/routes.jsx. They cannot be imported
// here: that file is JSX, and this config is plain Node.
const PAGES = ['/', '/menopause', '/metabolic', '/longevity', '/about', '/fees', '/privacy']

// One app, one HTML file. The router decides what renders at each address, so
// index.html is the only entry and Vite's default input is right.
//
// The catch with that is the server: ask it for /fees directly — by typing the
// address, refreshing, or following a link from elsewhere — and it looks for a
// file of that name, finds none and returns 404. The app never gets to run.
// Every static host needs telling to serve index.html for unknown paths
// instead. public/_redirects does it on Netlify and Cloudflare Pages; the
// plugin below writes a copy of index.html as 404.html, which is how GitHub
// Pages and several others are told the same thing. Vite's own dev and preview
// servers already do it, so this only matters once the site is deployed.
// It copies the built file rather than emitting one during the bundle: Vite
// writes index.html after generateBundle has run, so there is nothing to copy
// until the build closes.
function spaFallback() {
  let outDir = ''
  return {
    name: 'spa-fallback-404',
    apply: 'build',
    configResolved(config) { outDir = resolve(config.root, config.build.outDir) },
    closeBundle() {
      const page = resolve(outDir, 'index.html')
      if (existsSync(page)) copyFileSync(page, resolve(outDir, '404.html'))
    },
  }
}

// robots.txt and sitemap.xml, written from the two constants at the top of this
// file rather than kept as files in public/. A sitemap has to spell out whole
// URLs, and a hand-written one goes stale the moment a page is added or the
// site moves — this way the page list lives next to the router's and there is
// one address to change.
//
// They are worth having for more than search engines: a domain with neither
// looks unfinished to the reputation services that newly registered sites get
// judged by, which is what the NCSC's DNS filter was reacting to.
function seoFiles() {
  let outDir = ''
  return {
    name: 'robots-and-sitemap',
    apply: 'build',
    configResolved(config) { outDir = resolve(config.root, config.build.outDir) },
    closeBundle() {
      const today = new Date().toISOString().slice(0, 10)

      const robots = [
        'User-agent: *',
        'Allow: /',
        '',
        `Sitemap: ${SITE_URL}/sitemap.xml`,
        '',
      ].join('\n')

      const urls = PAGES.map((path) => [
        '  <url>',
        `    <loc>${SITE_URL}${path}</loc>`,
        `    <lastmod>${today}</lastmod>`,
        // The home page is the one anyone should land on first; the rest sit
        // a step below it. Search engines treat this as a hint at most.
        `    <priority>${path === '/' ? '1.0' : '0.8'}</priority>`,
        '  </url>',
      ].join('\n')).join('\n')

      const sitemap = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        urls,
        '</urlset>',
        '',
      ].join('\n')

      writeFileSync(resolve(outDir, 'robots.txt'), robots, 'utf8')
      writeFileSync(resolve(outDir, 'sitemap.xml'), sitemap, 'utf8')
    },
  }
}

export default defineConfig({
  plugins: [react(), spaFallback(), seoFiles()],
})
