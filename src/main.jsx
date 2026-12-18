import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { routes } from './routes'
import NotFoundPage from './NotFoundPage'
import { pages } from './data/pages'
import ScrollManager from './components/ScrollManager'
import usePageMeta from './components/usePageMeta'
import './index.css'

// Each route's title and description are set by a wrapper rather than inside
// the page components, so a page stays a page and knows nothing about where it
// sits in the site.
// the not-found page's own title and description, from the one page list
const notFound = pages.find((p) => p.path === '/404')

function Page({ title, description, noindex, children }) {
  usePageMeta(title, description, { noindex })
  return children
}

// The old addresses ended in .html, one real file per page. They are still in
// the wild — in search results, in anything already linked or bookmarked — so
// each one sends the reader to the page that replaced it instead of failing.
// Derived from the page list rather than typed out. The hand-written version
// of this had already fallen behind — /privacy.html and /404.html were missing
// — which is the failure this file's own comment above warns about. Built from
// `pages`, a new page brings its .html address with it and cannot be
// forgotten.
const legacy = pages.map(({ path }) => [
  path === '/' ? '/index.html' : `${path}.html`,
  path,
])

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <ScrollManager />
      <Routes>
        {routes.map((r) => (
          <Route
            key={r.path}
            path={r.path}
            element={<Page title={r.title} description={r.description} noindex={r.noindex}>{r.element}</Page>}
          />
        ))}
        {legacy.map(([from, to]) => (
          <Route key={from} path={from} element={<Navigate to={to} replace />} />
        ))}
        {/* Anything else shows the not-found page, at the address that was
            asked for.

            It used to send the reader to the home page. That quietly undid the
            server's work: Apache answers a missing address with 404 and the
            not-found page, then this line loaded and bounced the visitor to
            the home page anyway — so the only people who ever saw a real 404
            were the ones running no JavaScript, which is to say the crawlers
            and nobody else. Staying put also keeps the address in the bar, so
            a reader can see the typo for themselves. */}
        <Route
          path="*"
          element={
            <Page title={notFound.title} description={notFound.description} noindex>
              <NotFoundPage />
            </Page>
          }
        />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
)
