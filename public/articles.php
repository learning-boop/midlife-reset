<?php
/**
 * The public blog: /articles and /articles/<slug>.
 *
 * Rendered here rather than in React on purpose. The whole reason these pages
 * exist is to be found, and a page React assembles after it loads is a page
 * that reaches Google late, Bing poorly, and the AI crawlers — which mostly do
 * not run scripts at all — not at all. PHP puts the whole article in the HTML
 * the server sends, which is what every one of them reads.
 */

declare(strict_types=1);

require_once __DIR__ . '/inc/boot.php';
require_once __DIR__ . '/inc/html.php';
require_once __DIR__ . '/inc/layout.php';
require_once __DIR__ . '/inc/posts.php';

$slug = trim((string) ($_GET['slug'] ?? ''), '/');

// Anything that is not a plain slug is not one of ours; answering 404 rather
// than looking it up keeps odd paths out of the database entirely.
if ($slug !== '' && !preg_match('/^[a-z0-9][a-z0-9-]{0,99}$/', $slug)) {
    render_404('That article does not exist.');
}

$slug === '' ? render_index() : render_article($slug);

function render_index(): void
{
    $posts = live_posts(60);
    $title = 'Menopause & Midlife Health Articles by a GP | Kaya Reset';
    $description = 'Plain-English guides to perimenopause, menopause, midlife weight, '
        . 'insulin resistance and longevity, written and reviewed by Dr Sarika Gorantyal, GP.';

    render_page([
        'title' => $title,
        'description' => $description,
        'canonical' => site_url() . '/articles',
        'jsonld' => [
            '@context' => 'https://schema.org',
            '@type' => 'Blog',
            'name' => 'Kaya Reset Clinic articles',
            'description' => $description,
            'url' => site_url() . '/articles',
            'publisher' => [
                '@type' => 'MedicalBusiness',
                'name' => 'Kaya Reset Clinic',
                'url' => site_url(),
            ],
        ],
    ], function () use ($posts) {
        ?>
        <section class="legal">
          <div class="wrap">
            <p class="kicker">Articles</p>
            <h1>Notes on midlife health</h1>
            <p class="lede">On menopause, metabolic health and living well for longer —
               written by Dr Sarika Gorantyal.</p>

            <?php if (!$posts): ?>
              <p>The first articles are being written. Please check back soon.</p>
            <?php else: ?>
              <div class="post-list">
                <?php foreach ($posts as $p): ?>
                  <article class="post-card">
                    <?php if ($p['image'] !== ''): ?>
                      <a class="post-shot" href="/articles/<?= e($p['slug']) ?>">
                        <img src="<?= e($p['image']) ?>" alt="<?= e($p['image_alt']) ?>" loading="lazy">
                      </a>
                    <?php endif; ?>
                    <div class="post-text">
                      <time datetime="<?= e(substr((string) $p['published_at'], 0, 10)) ?>">
                        <?= e(pretty_date((string) $p['published_at'])) ?>
                      </time>
                      <h2><a href="/articles/<?= e($p['slug']) ?>"><?= e($p['title']) ?></a></h2>
                      <p><?= e($p['excerpt']) ?></p>
                      <a class="link" href="/articles/<?= e($p['slug']) ?>">Read this article →</a>
                    </div>
                  </article>
                <?php endforeach; ?>
              </div>
            <?php endif; ?>
          </div>
        </section>
        <?php
    });
}

function render_article(string $slug): void
{
    $post = live_post_by_slug($slug);
    if (!$post) {
        render_404('That article does not exist, or has not been published yet.');
    }

    $url = post_url($post);
    $title = $post['meta_title'] !== '' ? $post['meta_title'] : $post['title'] . ' | Kaya Reset Clinic';
    $description = $post['meta_description'] !== '' ? $post['meta_description'] : $post['excerpt'];
    $image = $post['image'] !== ''
        ? (substr($post['image'], 0, 4) === 'http' ? $post['image'] : site_url() . $post['image'])
        : site_url() . '/images/dr-sarika-seated.jpg';

    /**
     * The author block is the part that matters most here. Health content is
     * judged on who wrote it, and this is where a machine is told that the
     * author is a named, registered doctor rather than an anonymous site.
     */
    $jsonld = [
        '@context' => 'https://schema.org',
        '@type' => 'Article',
        'headline' => $post['title'],
        'description' => $description,
        'image' => $image,
        'datePublished' => date('c', strtotime((string) $post['published_at'])),
        'dateModified' => date('c', strtotime((string) $post['updated_at'])),
        'mainEntityOfPage' => ['@type' => 'WebPage', '@id' => $url],
        'author' => [
            '@type' => 'Person',
            'name' => 'Dr Sarika Gorantyal',
            'jobTitle' => 'Lifestyle Medicine and Longevity Doctor',
            'url' => site_url() . '/about',
        ],
        'publisher' => [
            '@type' => 'MedicalBusiness',
            'name' => 'Kaya Reset Clinic',
            'url' => site_url(),
        ],
    ];

    render_page([
        'title' => $title,
        'description' => $description,
        'canonical' => $url,
        'image' => $image,
        'type' => 'article',
        'jsonld' => $jsonld,
    ], function () use ($post) {
        ?>
        <article class="legal post-single">
          <div class="wrap">
            <p class="kicker"><a href="/articles">Articles</a></p>
            <h1><?= e($post['title']) ?></h1>
            <p class="post-byline">
              <time datetime="<?= e(substr((string) $post['published_at'], 0, 10)) ?>">
                <?= e(pretty_date((string) $post['published_at'])) ?>
              </time>
              · Dr Sarika Gorantyal
            </p>

            <?php if ($post['image'] !== ''): ?>
              <img class="post-hero" src="<?= e($post['image']) ?>"
                   alt="<?= e($post['image_alt']) ?>">
            <?php endif; ?>

            <?php /* Already rebuilt from an allowlist on save — see sanitise_html.
                     Escaping it here would print the tags instead of applying them. */ ?>
            <div class="legal-body post-body"><?= $post['body'] ?></div>

            <p class="post-foot">
              Written by <a href="/about">Dr Sarika Gorantyal</a>, Lifestyle Medicine and
              Longevity Doctor. This article is general information, not medical advice
              for any individual. For advice about your own health, book a consultation.
            </p>
            <p><a class="btn btn-plum" href="/fees">See fees and book a discovery call</a></p>
          </div>
        </article>
        <?php
    });
}
