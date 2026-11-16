import { useState } from 'react'

// The form posts to subscribe.php, which emails the sign-up to the clinic.
//
// It used to show "Thank you — you're on the list" the moment it was
// submitted and do nothing else: there was no provider behind it, and every
// name and address typed into it was discarded. So the success message is now
// shown only once the server has confirmed the mail was sent, and a failure
// says so rather than thanking someone for nothing.
//
// The destination address is not here. Anything in this file is published in
// the JavaScript bundle, where address harvesters read it; it lives in the PHP
// instead, which the server executes and never sends to the browser.
export default function Mailing() {
  // 'idle' | 'sending' | 'done' | 'error'
  const [state, setState] = useState('idle')
  const [error, setError] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    if (state === 'sending') return

    setState('sending')
    setError('')

    try {
      const res = await fetch('/subscribe.php', {
        method: 'POST',
        body: new FormData(e.currentTarget),
      })
      // A static host with no PHP returns the file itself, or the app's own
      // index.html, either of which parses as anything but the JSON expected.
      // Treating that as a failure is right: nothing was sent.
      const data = await res.json().catch(() => null)
      if (!res.ok || !data?.ok) {
        throw new Error(data?.error || 'Sorry — something went wrong. Please try again in a moment.')
      }
      setState('done')
    } catch (err) {
      setError(err.message || 'Sorry — something went wrong. Please try again in a moment.')
      setState('error')
    }
  }

  return (
    <section className="mail">
      <div className="wrap">
        <div>
          <h3>Stay in touch</h3>
          <p>Occasional notes on midlife health, longevity and lifestyle medicine — no more than once a month.</p>
        </div>
        {state === 'done' ? (
          <p style={{ color: 'var(--ink)' }}>Thank you — you&rsquo;re on the list.</p>
        ) : (
          <form onSubmit={submit} noValidate={false}>
            <input type="text" name="name" placeholder="Name" aria-label="Name" required
                   maxLength={120} autoComplete="name" disabled={state === 'sending'} />
            <input type="email" name="email" placeholder="Email" aria-label="Email" required
                   maxLength={190} autoComplete="email" disabled={state === 'sending'} />
            {/* The honeypot: off screen rather than hidden, because a bot
                skips display:none but fills a field it can reach. tabIndex
                -1 and aria-hidden keep it away from anyone using a keyboard
                or a screen reader. */}
            <input type="text" name="website" className="hp" tabIndex={-1}
                   autoComplete="off" aria-hidden="true" />
            <button className="btn btn-plum" type="submit" disabled={state === 'sending'}>
              {state === 'sending' ? 'Sending…' : 'Join'}
            </button>
            {/* aria-live so the message is announced, not only seen */}
            {state === 'error' && (
              <p className="mail-error" role="alert">{error}</p>
            )}
          </form>
        )}
      </div>
    </section>
  )
}
