<?php
/**
 * The admin's own shell. Separate from the site's: this is a tool, not a page,
 * and it has no business carrying the clinic's navigation or its booking
 * buttons.
 */

declare(strict_types=1);

require_once __DIR__ . '/html.php';

function admin_head(string $title, bool $withEditor = false): void
{
    header('Content-Type: text/html; charset=utf-8');
    // Nothing in here should ever reach an index, even by accident.
    header('X-Robots-Tag: noindex, nofollow', true);
    ?>
<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title><?= e($title) ?> · Kaya admin</title>
<link rel="icon" type="image/png" href="/favicon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400..600&display=swap">
<link rel="stylesheet" href="/admin/admin.css">
<?php if ($withEditor): ?>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/quill@2.0.3/dist/quill.snow.css">
<?php endif; ?>
</head>
<body>
    <?php
}

function admin_bar(bool $loggedIn = true, string $here = ''): void
{
    ?>
<div class="bar">
  <div class="wrap">
    <div>
      <strong>Kaya Reset Clinic</strong>
      <span class="sub">— articles</span>
    </div>
    <?php if ($loggedIn): ?>
      <nav>
        <a href="/admin/"<?= $here === 'articles' ? ' class="on"' : '' ?>>Articles</a>
        <a href="/admin/account.php"<?= $here === 'account' ? ' class="on"' : '' ?>>Account</a>
        <a href="/articles" target="_blank" rel="noopener">View the blog</a>
        <?php $me = function_exists('current_admin') ? current_admin() : null; ?>
        <?php if ($me): ?><span class="who" title="Signed in as"><?= e((string) $me['email']) ?></span><?php endif; ?>
        <a href="/admin/logout.php" class="out">Sign out</a>
      </nav>
    <?php endif; ?>
  </div>
</div>
    <?php
}

function admin_foot(): void
{
    ?>
</body>
</html>
    <?php
}

/** A one-off message carried across a redirect, so a reload cannot repeat the action. */
function flash(?string $message = null, string $kind = 'ok'): ?array
{
    kaya_session();
    if ($message !== null) {
        $_SESSION['flash'] = ['kind' => $kind, 'text' => $message];
        return null;
    }
    $f = $_SESSION['flash'] ?? null;
    unset($_SESSION['flash']);
    return $f;
}

function show_flash(): void
{
    $f = flash();
    if ($f) {
        echo '<p class="note ' . e($f['kind']) . '">' . e($f['text']) . '</p>';
    }
}
