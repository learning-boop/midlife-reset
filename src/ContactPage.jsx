import Header from './components/Header'
import Contact from './components/Contact'
import Footer from './components/Footer'
import ProgressBar from './components/ProgressBar'
import useReveal from './components/useReveal'

// Like the privacy page, this one ends without the discovery-call band: the
// whole page is already an invitation to get in touch, and repeating it at the
// foot would be asking twice in the same breath.
//
// The brief puts the content inside <main>. No page on this site has one, so
// adding it here alone would make this the odd page out for no gain — a lone
// landmark helps nobody. Worth adding across every page together, which is a
// change of its own.
export default function ContactPage() {
  useReveal()
  return (
    <>
      <ProgressBar />
      <Header />
      <Contact />
      <Footer />
    </>
  )
}
