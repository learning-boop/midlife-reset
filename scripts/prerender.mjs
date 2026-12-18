/**
 * Writes a finished HTML file for every route, after `vite build`.
 *
 * Why this exists: index.html is one shell serving seven addresses, and the
 * title, description, canonical and Open Graph tags are written by React once
 * it mounts. Anything that does not execute JavaScript therefore sees the home
 * page's title on all seven — which is most of what matters here:
 *
 *   - WhatsApp, LinkedIn, Instagram and iMessage build link previews from the
 *     HTML and never run scripts, so every shared link previewed as the home
 *     page whichever page it pointed at;
 *   - GPTBot, PerplexityBot, ClaudeBot and the other AI crawlers mostly do not
 *     run scripts either, so none of the per-page content reached them;
 *   - Bing's renderer is far weaker than Google's.
 *
 * So each route is loaded in headless Chrome and its finished DOM saved. No
 * wording changes anywhere: the same words simply arrive in the HTML instead
 * of being written in afterwards.
 *
 * Chrome rather than react-dom/server: this app reads the viewport all over
 * the place — IntersectionObserver reveals, scroll-scrubbed headings, a video
 * hero, matchMedia. Rendering it in Node would mean guarding every one of
 * those. A real browser just runs them.
 *
 * The one trap is that a snapshot freezes whatever the page happened to be
 * doing. Two things here animate: the reveal observer, which hides elements
 * until they scroll in, and the typewriter in the hero's h1, which would have
 * been caught mid-word — baking half a word into the most important heading on
 * the site. Both already bail out under prefers-reduced-motion, showing
 * everything and setting the full word, so Chrome is told to force it on. That
 * is also the honest thing to snapshot: it is what a reader who asks for no
 * animation sees.
 */

import { createServer } from 'node:http'
import { spawn } from 'node:child_process'
import { readFile, writeFile, mkdtemp, rm } from 'node:fs/promises'
import { existsSync, writeFileSync, mkdirSync } from 'node:fs'
import { resolve, extname, join } from 'node:path'
import { tmpdir } from 'node:os'

const DIST = resolve(process.cwd(), 'dist')

// The one list, shared with the router and the sitemap. '/' becomes
// index.html; the rest become <name>.html, which .htaccess serves for the
// clean address. Directories were the alternative and mod_dir redirects /fees
// to /fees/ to serve one, which would fight the canonical tags.
import { paths as ROUTES } from '../src/data/pages.js'

const CHROME = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].find((p) => existsSync(p))

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.mp4': 'video/mp4',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml',
  '.txt': 'text/plain',
}

// A static server over dist, falling back to index.html, so the routes resolve
// exactly as they will once uploaded. file:// cannot be used: every asset is
// referenced from the site root and those references break without an origin.
function serve() {
  return new Promise((ok) => {
    const server = createServer(async (req, res) => {
      const path = decodeURIComponent(req.url.split('?')[0])
      let file = resolve(DIST, '.' + path)
      if (!file.startsWith(DIST) || !existsSync(file) || !extname(file)) {
        file = resolve(DIST, 'index.html')
      }
      try {
        const body = await readFile(file)
        res.writeHead(200, { 'Content-Type': TYPES[extname(file)] || 'application/octet-stream' })
        res.end(body)
      } catch {
        res.writeHead(404).end('not found')
      }
    })
    server.listen(0, '127.0.0.1', () => ok({ server, port: server.address().port }))
  })
}

function dumpDom(url, profileDir) {
  return new Promise((ok, fail) => {
    const child = spawn(CHROME, [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      '--mute-audio',
      // Its own profile, so this never touches the signed-in Chrome on the
      // machine and two runs cannot collide over one profile lock.
      `--user-data-dir=${profileDir}`,
      // The whole reason the snapshot is safe — see the note at the top.
      '--force-prefers-reduced-motion',
      // Google Tag Manager ships in the page, and this is a real Chrome
      // loading every route. Left alone it would fire a pageview for each one
      // on every build, filling the client's analytics with traffic that is
      // really just the build machine. Resolving the tag host to nowhere stops
      // the request without removing the snippet from the HTML being saved —
      // the markup still ships, it simply cannot phone home while being made.
      '--host-resolver-rules=MAP *.googletagmanager.com 127.0.0.1:9,'
        + 'MAP *.google-analytics.com 127.0.0.1:9',
      // Fast-forward timers so anything deferred has run by the time the DOM
      // is taken, without waiting out the wall clock.
      '--virtual-time-budget=9000',
      '--dump-dom',
      url,
    ], { stdio: ['ignore', 'pipe', 'pipe'] })

    let out = '', err = ''
    child.stdout.on('data', (d) => { out += d })
    child.stderr.on('data', (d) => { err += d })
    child.on('error', fail)
    child.on('close', (code) => {
      if (code !== 0 && !out) fail(new Error(`chrome exited ${code}: ${err.slice(0, 400)}`))
      else ok(out)
    })
  })
}

// Checks worth failing the build over. A snapshot that is quietly wrong is
// worse than no snapshot: it would be published and look fine in a browser,
// because the browser runs the scripts that paper over it.
// The consent banner is in the page before any script runs, so that it is
// there for a reader whose first paint beats JavaScript. But this snapshot is
// taken with the scripts running, and consent.js un-hides the banner when it
// finds no stored answer — which, in a fresh build, is always. Left alone, the
// banner would be baked visible into every page and shown to people who had
// already answered. The snapshot is put back to the state the page is meant to
// ship in, and check() below refuses to build if it ever is not.
function rehideConsent(html) {
  return html.replace(
    /(<div id="cookie-consent")((?:(?!>)[\s\S])*?)(>)/,
    (m, open, attrs, close) => (/(^|\s)hidden(\s|$|=)/.test(attrs) ? m : open + attrs + ' hidden' + close)
  )
}

function check(html, route) {
  const problems = []
  const consentTag = (html.match(/<div id="cookie-consent"(?:(?!>)[\s\S])*?>/) || [])[0]
  if (consentTag && !/(^|\s)hidden(\s|>|=)/.test(consentTag)) {
    problems.push('consent banner snapshotted visible — it would show to people who already answered')
  }
  const title = (html.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || ''
  const h1s = html.match(/<h1[\s>]/gi) || []
  if (!title.trim()) problems.push('no title')
  if (h1s.length !== 1) problems.push(`${h1s.length} h1 tags, expected 1`)
  if (!/rel="canonical"/.test(html)) problems.push('no canonical')
  if (!/property="og:title"/.test(html)) problems.push('no og:title')
  if (!/<div id="root">[\s\S]*?<\/div>/.test(html) || html.indexOf('<div id="root"></div>') !== -1) {
    problems.push('#root is empty — the app did not render')
  }
  if (/class="[^"]*reveal-ready/.test(html)) {
    problems.push('reveal-ready present — content may be snapshotted invisible')
  }
  if (problems.length) throw new Error(`${route}: ${problems.join('; ')}`)
  return title
}

/**
 * The blog is rendered by PHP, but it has to look like the rest of the site —
 * same header, same footer, same stylesheet. Rather than keeping a second copy
 * of that markup by hand, which drifts the first time the navigation changes,
 * it is lifted out of the page Chrome has just rendered and written as a PHP
 * file the blog includes.
 *
 * The stylesheet matters as much as the markup: its name carries a content
 * hash that changes with every build, so a hard-coded link would 404 the day
 * after any change to the CSS.
 *
 * The script tag is deliberately not carried across. Loading the React bundle
 * on a blog page would mount the app into #root, find no route for /articles
 * and send the reader to the home page.
 */
function writeChrome(html) {
  const css = (html.match(/<link[^>]+rel="stylesheet"[^>]*href="([^"]+)"/) || [])[1] || ''
  const header = (html.match(/<header[\s\S]*?<\/header>/) || [])[0] || ''
  const footer = (html.match(/<footer[\s\S]*?<\/footer>/) || [])[0] || ''
  const menu = (html.match(/<div class="mobile-menu[\s\S]*?<\/div>\s*<\/header>/) || [])[0]

  // The site-wide structured data — the clinic, Dr Sarika, the website itself —
  // lifted from the page that has just rendered it rather than written out a
  // second time for the blog. It is the same reasoning as the header and
  // footer above: a hand-kept copy agrees with the original exactly once, on
  // the day it is written, and the address or the qualifications then drift
  // apart silently. schemaFor() puts the shared block first on every page.
  const schema = (html.match(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/) || [])[1] || ''

  if (!css || !header || !footer || !schema) {
    throw new Error(
      `chrome.php: could not find ${!css ? 'the stylesheet' : !header ? 'the header' : !footer ? 'the footer' : 'the structured data'} ` +
      'in the rendered home page. The blog would be published without the site around it.'
    )
  }

  const php = [
    '<?php',
    '/**',
    ' * GENERATED — do not edit.',
    ' *',
    ' * Written by scripts/prerender.mjs from the rendered home page on every',
    ' * build, so the blog carries the same header, footer and stylesheet as the',
    ' * rest of the site and cannot fall out of step with it. Edit the React',
    ' * components instead and build again.',
    ' */',
    'return [',
    `    'css' => ${JSON.stringify(css)},`,
    `    'header' => ${JSON.stringify(header)},`,
    `    'footer' => ${JSON.stringify(footer)},`,
    `    'schema' => ${JSON.stringify(schema)},`,
    '];',
    '',
  ].join('\n')

  const dir = resolve(DIST, 'inc')
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true })
  writeFileSync(resolve(dir, 'chrome.php'), php, 'utf8')
  return { cssName: css.split('/').pop(), headerKb: Math.round(header.length / 1024), hasMenu: !!menu, schemaKb: Math.round(schema.length / 1024) }
}

async function main() {
  if (!CHROME) throw new Error('No Chrome found; cannot prerender.')
  if (!existsSync(resolve(DIST, 'index.html'))) throw new Error('No dist/index.html; run vite build first.')

  const profileDir = await mkdtemp(join(tmpdir(), 'krc-prerender-'))
  const { server, port } = await serve()
  const pages = []
  let chromeInfo = null

  try {
    for (const route of ROUTES) {
      const html = rehideConsent(await dumpDom(`http://127.0.0.1:${port}${route}`, profileDir))
      const title = check(html, route)
      const name = route === '/' ? 'index.html' : `${route.slice(1)}.html`
      await writeFile(resolve(DIST, name), html, 'utf8')
      // The home page is the one the blog borrows its furniture from.
      if (route === '/') chromeInfo = writeChrome(html)
      pages.push({ route, name, title, kb: Math.round(html.length / 1024) })
    }
  } finally {
    server.close()
    await rm(profileDir, { recursive: true, force: true }).catch(() => {})
  }

  if (chromeInfo) {
    console.log(`
blog chrome: inc/chrome.php  (header + footer + ${chromeInfo.cssName})`)
  }
  const w = Math.max(...pages.map((p) => p.name.length))
  console.log('\nprerendered:')
  for (const p of pages) {
    console.log(`  ${p.name.padEnd(w)}  ${String(p.kb).padStart(3)} KB  ${p.title.slice(0, 58)}`)
  }
}

main().catch((e) => { console.error('\nprerender failed:', e.message); process.exit(1) })
