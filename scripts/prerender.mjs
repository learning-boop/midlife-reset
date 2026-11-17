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
import { existsSync } from 'node:fs'
import { resolve, extname, join } from 'node:path'
import { tmpdir } from 'node:os'

const DIST = resolve(process.cwd(), 'dist')

// Keep in step with src/routes.jsx. '/' becomes index.html; the rest become
// <name>.html, which .htaccess serves for the clean address. Directories were
// the alternative and mod_dir redirects /fees to /fees/ to serve one, which
// would fight the canonical tags.
const ROUTES = ['/', '/menopause', '/metabolic', '/longevity', '/about', '/fees', '/privacy']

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
function check(html, route) {
  const problems = []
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

async function main() {
  if (!CHROME) throw new Error('No Chrome found; cannot prerender.')
  if (!existsSync(resolve(DIST, 'index.html'))) throw new Error('No dist/index.html; run vite build first.')

  const profileDir = await mkdtemp(join(tmpdir(), 'krc-prerender-'))
  const { server, port } = await serve()
  const pages = []

  try {
    for (const route of ROUTES) {
      const html = await dumpDom(`http://127.0.0.1:${port}${route}`, profileDir)
      const title = check(html, route)
      const name = route === '/' ? 'index.html' : `${route.slice(1)}.html`
      await writeFile(resolve(DIST, name), html, 'utf8')
      pages.push({ route, name, title, kb: Math.round(html.length / 1024) })
    }
  } finally {
    server.close()
    await rm(profileDir, { recursive: true, force: true }).catch(() => {})
  }

  const w = Math.max(...pages.map((p) => p.name.length))
  console.log('\nprerendered:')
  for (const p of pages) {
    console.log(`  ${p.name.padEnd(w)}  ${String(p.kb).padStart(3)} KB  ${p.title.slice(0, 58)}`)
  }
}

main().catch((e) => { console.error('\nprerender failed:', e.message); process.exit(1) })
