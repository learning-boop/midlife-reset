<?php
/**
 * The page shell for everything PHP renders.
 *
 * The header and footer are not written here. They are lifted from the built
 * React site at build time into inc/chrome.php, so the blog carries the same
 * navigation as the rest of the site and cannot drift out of step when the
 * menu changes. The stylesheet is taken from there too — its name carries a
 * content hash that changes with every build.
 *
 * The React bundle is deliberately NOT loaded on these pages. It would mount
 * the single-page app into #root, find no route matching /articles, and
 * redirect the reader to the home page. The small script at the foot is the
 * one piece of the app these pages need: the mobile menu.
 */

declare(strict_types=1);

require_once __DIR__ . '/html.php';

function chrome(): array
{
    static $c = null;
    if ($c === null) {
        $file = __DIR__ . '/chrome.php';
        $c = is_file($file) ? require $file : ['css' => '', 'header' => '', 'footer' => ''];
    }
    return $c;
}

function site_url(): string
{
    $c = kaya_config();
    return rtrim((string) ($c['site_url'] ?? 'https://kayaresetclinic.co.uk'), '/');
}

/**
 * @param array    $o   title, description, canonical, image, type, jsonld, noindex
 * @param callable $body echoes the page content
 */
function render_page(array $o, callable $body): void
{
    $chrome = chrome();
    $title = (string) ($o['title'] ?? 'Kaya Reset Clinic');
    $desc = (string) ($o['description'] ?? '');
    $canonical = (string) ($o['canonical'] ?? '');
    $image = (string) ($o['image'] ?? site_url() . '/images/dr-sarika-seated.jpg');

    header('Content-Type: text/html; charset=utf-8');
    ?>
<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title><?= e($title) ?></title>
<?php if ($desc !== ''): ?>
<meta name="description" content="<?= e($desc) ?>">
<?php endif; ?>
<?php if (!empty($o['noindex'])): ?>
<meta name="robots" content="noindex, nofollow">
<?php elseif ($canonical !== ''): ?>
<link rel="canonical" href="<?= e($canonical) ?>">
<?php endif; ?>
<link rel="icon" type="image/png" href="/favicon.png">
<?php if ($chrome['css'] !== ''): ?>
<link rel="stylesheet" href="<?= e($chrome['css']) ?>">
<?php endif; ?>
<meta property="og:site_name" content="Kaya Reset Clinic">
<meta property="og:locale" content="en_GB">
<meta property="og:type" content="<?= e($o['type'] ?? 'website') ?>">
<meta property="og:title" content="<?= e($title) ?>">
<meta property="og:description" content="<?= e($desc) ?>">
<meta property="og:url" content="<?= e($canonical) ?>">
<meta property="og:image" content="<?= e($image) ?>">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="<?= e($title) ?>">
<meta name="twitter:description" content="<?= e($desc) ?>">
<meta name="twitter:image" content="<?= e($image) ?>">
<?php /* The site-wide block: the clinic, Dr Sarika and the website, exactly as
   the React pages carry it. Lifted from the rendered home page at build time
   into chrome.php, so the blog cannot disagree with the rest of the site about
   the address or the qualifications. Without it the articles were floating
   free: a search engine or an assistant reading one had nothing tying it to
   the clinic that published it. The page's own Blog block follows. */ ?>
<?php if (!empty($chrome['schema'])): ?>
<script type="application/ld+json"><?= $chrome['schema'] ?></script>
<?php endif; ?>
<?php if (!empty($o['jsonld'])): ?>
<script type="application/ld+json"><?= json_encode(
    $o['jsonld'],
    JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP
) ?></script>
<?php endif; ?>
<!-- Consent defaults, which must run BEFORE the container below. Denied here
     means GTM loads but stores nothing and sends no identifying data until the
     visitor agrees; after the container it would be too late, the tags having
     already fired. security_storage is strictly necessary and needs no
     consent. Kept identical to the one in index.html — the two pages share a
     container, so they must not disagree about its defaults. -->
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }
  gtag('consent', 'default', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    security_storage: 'granted'
  });
</script>
<!-- Google Tag Manager, container GTM-PFMJ9TSD. The same container as the
     React pages, so the blog's traffic lands in one place rather than looking
     like a separate site. The admin deliberately does not carry it: tracking
     the one person who writes the articles tells nobody anything. -->
<script>
  (function (w, d, s, l, i) {
    w[l] = w[l] || [];
    w[l].push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
    var f = d.getElementsByTagName(s)[0], j = d.createElement(s),
        dl = l != 'dataLayer' ? '&l=' + l : '';
    j.async = true;
    j.src = 'https://www.googletagmanager.com/gtm.js?id=' + i + dl;
    f.parentNode.insertBefore(j, f);
  })(window, document, 'script', 'dataLayer', 'GTM-PFMJ9TSD');
</script>
</head>
<body>
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-PFMJ9TSD"
  height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
<div id="root">
<?= $chrome['header'] ?>
<main>
<?php $body(); ?>
</main>
<?= $chrome['footer'] ?>
</div>
<script>
/* The burger menu. On the React pages this is a component; here it is the
   only behaviour the page needs, so it is eight lines rather than a bundle. */
(function () {
  var b = document.querySelector('.burger');
  var m = document.querySelector('.mobile-menu');
  if (!b || !m) return;
  b.addEventListener('click', function () {
    var open = m.classList.toggle('open');
    b.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
})();
</script>
<!-- Cookie consent, the same markup and the same /consent.js as the React
     pages, so a visitor who answers on an article is not asked again on the
     home page: one container, one answer, one place it is stored. Both
     buttons carry equal weight because the ICO requires refusing to be as
     easy as agreeing. -->
<div id="cookie-consent" class="consent" role="dialog" aria-modal="false"
     aria-labelledby="consent-title" hidden>
  <div class="consent-inner">
    <div class="consent-text">
      <p id="consent-title" class="consent-head">Cookies on this site</p>
      <p>We use cookies to measure how the site is used, which helps us
        improve it. We only set them if you agree. Essential cookies that
        make the site work are always on. See our
        <a href="/privacy">privacy policy</a>.</p>
    </div>
    <div class="consent-buttons">
      <button type="button" class="consent-btn" data-consent="rejected">Reject</button>
      <button type="button" class="consent-btn" data-consent="accepted">Accept</button>
    </div>
  </div>
</div>
<script src="/consent.js" defer></script>
</body>
</html>
    <?php
}

/** A 404 that looks like the site rather than like Apache. */
function render_404(string $message = 'That page does not exist.'): void
{
    http_response_code(404);
    render_page(
        ['title' => 'Not found | Kaya Reset Clinic', 'noindex' => true],
        function () use ($message) {
            ?>
            <section class="legal">
              <div class="wrap">
                <h1>Not found</h1>
                <p class="lede"><?= e($message) ?></p>
                <p><a class="btn btn-plum" href="/">Back to the home page</a></p>
              </div>
            </section>
            <?php
        }
    );
    exit;
}
