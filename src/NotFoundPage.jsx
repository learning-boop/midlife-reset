import Header from './components/Header'
import NotFound from './components/NotFound'
import Footer from './components/Footer'

// Deliberately plainer than the rest: no progress bar, no reveal animations and
// no discovery band. Someone here is lost, and the job of the page is to point
// them somewhere useful quickly rather than to sell to them.
export default function NotFoundPage() {
  return (
    <>
      <Header />
      <NotFound />
      <Footer />
    </>
  )
}
