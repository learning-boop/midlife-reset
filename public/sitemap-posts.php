<?php
/**
 * The articles half of the sitemap.
 *
 * Generated on request rather than at build time, because an article appears
 * when Dr Sarika publishes it and there is no build between her pressing the
 * button and the page being live. sitemap.xml is an index pointing here and
 * at the static list of pages.
 */
declare(strict_types=1);
require_once __DIR__ . '/inc/boot.php';
require_once __DIR__ . '/inc/html.php';
require_once __DIR__ . '/inc/layout.php';
require_once __DIR__ . '/inc/posts.php';

header('Content-Type: application/xml; charset=utf-8');
$base = site_url();
$posts = live_posts(5000);

echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
echo '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\n";
echo "  <url>\n    <loc>{$base}/articles</loc>\n    <changefreq>weekly</changefreq>\n  </url>\n";
foreach ($posts as $p) {
    $loc = $base . '/articles/' . $p['slug'];
    $mod = date('Y-m-d', strtotime((string) $p['published_at']));
    echo "  <url>\n    <loc>" . e($loc) . "</loc>\n    <lastmod>{$mod}</lastmod>\n  </url>\n";
}
echo '</urlset>' . "\n";
