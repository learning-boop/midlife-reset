import { Link } from 'react-router-dom'
import { paths } from '../data/pages'

// One anchor for the whole site, so no caller has to know whether a
// destination is a route or not.
//
// A path the router actually knows is swapped in without a reload. Everything
// else is an ordinary anchor: another site, an email address, a bare "#id" on
// the page you are already on — and the blog, which is rendered by PHP and is
// not a route at all.
//
// That last case is the one worth explaining. Sending /articles through the
// router looks right, because it begins with a slash like every other internal
// address. But the router has no such route, so it falls to the catch-all in
// main.jsx and quietly redirects to the home page: the link appears to work
// and takes you somewhere else. Checking against the real list of routes means
// any future page served by PHP behaves correctly without anyone remembering
// to add an exception here.
export default function SiteLink({ href = '', children, ...rest }) {
  if (!href.startsWith('/')) {
    return <a href={href} {...rest}>{children}</a>
  }

  // "/fees#cancellation" and "/#faq" are routes with a target on the page, so
  // compare on the path alone. "/" is what is left of "/#top".
  const path = href.split(/[?#]/)[0] || '/'
  if (!paths.includes(path)) {
    return <a href={href} {...rest}>{children}</a>
  }

  return <Link to={href} {...rest}>{children}</Link>
}
