<?php
/**
 * Reading and writing posts. Every query is prepared and every value is
 * bound — nothing is ever concatenated into SQL.
 */

declare(strict_types=1);

require_once __DIR__ . '/boot.php';
require_once __DIR__ . '/html.php';

/**
 * "Live" means published AND dated now or earlier, so a post can be written
 * today and dated for next Monday without appearing in between.
 */
const LIVE = "status = 'published' AND published_at IS NOT NULL AND published_at <= NOW()";

function live_posts(int $limit = 50, int $offset = 0): array
{
    $sql = 'SELECT id, slug, title, excerpt, image, image_alt, published_at
            FROM posts WHERE ' . LIVE . '
            ORDER BY published_at DESC LIMIT :lim OFFSET :off';
    $st = db()->prepare($sql);
    // Bound as integers: LIMIT will not take a string, and these two are the
    // only values in the file that come from a page number rather than a form.
    $st->bindValue(':lim', $limit, PDO::PARAM_INT);
    $st->bindValue(':off', $offset, PDO::PARAM_INT);
    $st->execute();
    return $st->fetchAll();
}

function count_live_posts(): int
{
    return (int) db()->query('SELECT COUNT(*) FROM posts WHERE ' . LIVE)->fetchColumn();
}

function live_post_by_slug(string $slug): ?array
{
    $st = db()->prepare('SELECT * FROM posts WHERE slug = :slug AND ' . LIVE . ' LIMIT 1');
    $st->execute([':slug' => $slug]);
    return $st->fetch() ?: null;
}

/** Admin only: drafts included. */
function post_by_id(int $id): ?array
{
    $st = db()->prepare('SELECT * FROM posts WHERE id = :id LIMIT 1');
    $st->execute([':id' => $id]);
    return $st->fetch() ?: null;
}

/** Admin only: everything, newest first. */
function all_posts(): array
{
    return db()->query(
        'SELECT id, slug, title, status, published_at, updated_at
         FROM posts ORDER BY COALESCE(published_at, updated_at) DESC'
    )->fetchAll();
}

/**
 * A slug nobody else is using. Two posts titled "Perimenopause explained"
 * would otherwise collide on a column that refuses duplicates, and the second
 * save would fail in front of the person writing it.
 */
function unique_slug(string $wanted, ?int $ignoreId = null): string
{
    $base = slugify($wanted);
    $slug = $base;
    $n = 2;
    while (true) {
        $sql = 'SELECT id FROM posts WHERE slug = :slug';
        $params = [':slug' => $slug];
        if ($ignoreId !== null) {
            $sql .= ' AND id <> :id';
            $params[':id'] = $ignoreId;
        }
        $st = db()->prepare($sql . ' LIMIT 1');
        $st->execute($params);
        if (!$st->fetch()) {
            return $slug;
        }
        $slug = $base . '-' . $n++;
    }
}

/** Creates or updates; returns the post id. */
function save_post(array $in, ?int $id = null): int
{
    $now = date('Y-m-d H:i:s');
    $title = trim((string) $in['title']);
    $body = sanitise_html((string) $in['body']);
    $excerpt = trim((string) ($in['excerpt'] ?? ''));
    if ($excerpt === '') {
        $excerpt = excerpt_from($body, 200);
    }
    $slug = unique_slug(($in['slug'] ?? '') !== '' ? (string) $in['slug'] : $title, $id);
    $status = ($in['status'] ?? 'draft') === 'published' ? 'published' : 'draft';

    // Dated when first published and not touched again, so editing an old
    // post does not move it to the top of the list.
    $publishedAt = $in['published_at'] ?? null;
    if ($status === 'published' && !$publishedAt) {
        $existing = $id ? post_by_id($id) : null;
        $publishedAt = $existing['published_at'] ?? $now;
    }

    $fields = [
        ':slug' => $slug,
        ':title' => $title,
        ':excerpt' => $excerpt,
        ':body' => $body,
        ':image' => trim((string) ($in['image'] ?? '')),
        ':image_alt' => trim((string) ($in['image_alt'] ?? '')),
        ':meta_title' => trim((string) ($in['meta_title'] ?? '')),
        ':meta_description' => trim((string) ($in['meta_description'] ?? '')),
        ':status' => $status,
        ':published_at' => $status === 'published' ? $publishedAt : null,
        ':updated_at' => $now,
    ];

    if ($id) {
        $sql = 'UPDATE posts SET slug=:slug, title=:title, excerpt=:excerpt, body=:body,
                image=:image, image_alt=:image_alt, meta_title=:meta_title,
                meta_description=:meta_description, status=:status,
                published_at=:published_at, updated_at=:updated_at WHERE id=:id';
        $fields[':id'] = $id;
        db()->prepare($sql)->execute($fields);
        return $id;
    }

    $sql = 'INSERT INTO posts (slug,title,excerpt,body,image,image_alt,meta_title,
            meta_description,status,published_at,created_at,updated_at)
            VALUES (:slug,:title,:excerpt,:body,:image,:image_alt,:meta_title,
            :meta_description,:status,:published_at,:created_at,:updated_at)';
    $fields[':created_at'] = $now;
    db()->prepare($sql)->execute($fields);
    return (int) db()->lastInsertId();
}

function delete_post(int $id): void
{
    db()->prepare('DELETE FROM posts WHERE id = :id')->execute([':id' => $id]);
}

/** The address a post lives at. */
function post_url(array $post): string
{
    return site_url() . '/articles/' . $post['slug'];
}
