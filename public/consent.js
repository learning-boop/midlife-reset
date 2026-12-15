// Cookie consent, shared by the React site and the PHP blog.
//
// What the law actually requires here, because it shapes every decision below.
// UK PECR needs consent BEFORE a non-essential cookie is set, not after. The
// ICO is equally clear that refusing must be as easy as agreeing, which rules
// out the common pattern of a bright "Accept" beside a grey "Manage
// preferences" three clicks from "No". And consent must be as easy to withdraw
// as it was to give, so a choice made once has to stay reachable afterwards.
//
// The gating is done with Google Consent Mode rather than by holding back the
// container script. Both block analytics before a choice; the difference is
// what happens afterwards. Consent Mode sets the denied defaults before GTM
// loads, so the container runs with analytics storage switched off and sets no
// cookies — and any tag added in the GTM dashboard later inherits that gate
// without anyone having to remember this file exists. Withholding the script
// would gate only what is in the container today and quietly stop gating
// anything added next year.
//
// security_storage stays granted throughout: it covers nothing but the
// strictly necessary, which needs no consent.
(function () {
  'use strict'

  var KEY = 'kaya-consent'

  // Bump when what is being consented to changes, so an old yes is not taken
  // as agreement to something the visitor never saw.
  var VERSION = 1

  var SIGNALS = ['analytics_storage', 'ad_storage', 'ad_user_data', 'ad_personalization']

  function gtag() { window.dataLayer.push(arguments) }

  function read() {
    try {
      var raw = localStorage.getItem(KEY)
      if (!raw) return null
      var saved = JSON.parse(raw)
      return saved && saved.v === VERSION ? saved : null
    } catch (e) {
      // Private browsing, or storage switched off. No stored choice is the
      // honest answer, and the banner asks again.
      return null
    }
  }

  function save(choice) {
    try {
      localStorage.setItem(KEY, JSON.stringify({ v: VERSION, choice: choice, at: Date.now() }))
    } catch (e) {
      // The visitor's answer is still honoured for this page; it just cannot
      // be remembered for the next one. Better than refusing to proceed.
    }
  }

  function apply(choice) {
    var state = choice === 'accepted' ? 'granted' : 'denied'
    var update = {}
    for (var i = 0; i < SIGNALS.length; i++) update[SIGNALS[i]] = state
    gtag('consent', 'update', update)

    // Lets anything in the container fire on the moment of agreement rather
    // than waiting for the next page.
    window.dataLayer.push({ event: 'consent_' + choice })
  }

  var banner = document.getElementById('cookie-consent')

  function show() {
    if (!banner) return
    banner.hidden = false
    // Moves the reader to the question instead of leaving a keyboard or screen
    // reader user to find it, without stealing focus mid-scroll on a page they
    // are already reading.
    var first = banner.querySelector('button')
    if (first && document.activeElement === document.body) first.focus()
  }

  function hide() {
    if (banner) banner.hidden = true
  }

  function choose(choice) {
    save(choice)
    apply(choice)
    hide()
  }

  var existing = read()
  if (existing) {
    apply(existing.choice)
    // Hidden explicitly rather than left as the markup shipped it. The
    // prerenderer runs this script while it builds, so whatever state the
    // banner is in at that moment is what gets baked into the static page —
    // which is how it once shipped visible on every page. Deciding the state
    // here instead of inheriting it means this is right regardless of how the
    // page arrived.
    hide()
  } else {
    show()
  }

  if (banner) {
    banner.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-consent]')
      if (btn) choose(btn.getAttribute('data-consent'))
    })
  }

  // Withdrawing has to be as easy as agreeing was, so every page carries a
  // footer link back to the question with the current answer pre-stated.
  document.addEventListener('click', function (e) {
    var link = e.target.closest('[data-cookie-settings]')
    if (!link) return
    e.preventDefault()
    show()
    if (banner) banner.scrollIntoView({ block: 'nearest' })
  })
})()
