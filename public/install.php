<?php
/**
 * One-time setup: creates the posts table and turns a password into the hash
 * to paste into the configuration file.
 *
 * Reachable only by someone who can already read kaya-config.php, because it
 * demands the setup_key from inside it. That is the point: there is no admin
 * account yet, so there is nothing to log in with, and a setup page anyone
 * could open is a setup page anyone could use.
 *
 * It sits at the web root rather than in inc/ because inc/ is blocked by
 * .htaccess — everything in there is a shared include that no browser should
 * ever fetch, and this is the one file in the set that is actually a page.
 *
 * DELETE THIS FILE once the site is running. The guard is a lock on a door
 * that does not need to exist after today.
 */

declare(strict_types=1);

require_once __DIR__ . '/inc/boot.php';
require_once __DIR__ . '/inc/html.php';

$config = kaya_config();
$key = (string) ($config['setup_key'] ?? '');
$given = (string) ($_GET['key'] ?? '');

if ($key === '' || !hash_equals($key, $given)) {
    http_response_code(404);
    exit('Not found.');
}

$messages = [];
$hash = null;

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
    if (isset($_POST['create_table'])) {
        try {
            db()->exec(
                "CREATE TABLE IF NOT EXISTS posts (
                    id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
                    slug VARCHAR(100) NOT NULL,
                    title VARCHAR(200) NOT NULL,
                    excerpt VARCHAR(400) NOT NULL DEFAULT '',
                    body MEDIUMTEXT NOT NULL,
                    image VARCHAR(255) NOT NULL DEFAULT '',
                    image_alt VARCHAR(255) NOT NULL DEFAULT '',
                    meta_title VARCHAR(200) NOT NULL DEFAULT '',
                    meta_description VARCHAR(400) NOT NULL DEFAULT '',
                    status ENUM('draft','published') NOT NULL DEFAULT 'draft',
                    published_at DATETIME NULL DEFAULT NULL,
                    created_at DATETIME NOT NULL,
                    updated_at DATETIME NOT NULL,
                    UNIQUE KEY uniq_slug (slug),
                    KEY idx_live (status, published_at)
                 ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci"
            );
            $messages[] = ['ok', 'The posts table is ready.'];
        } catch (PDOException $e) {
            error_log('kaya install: ' . $e->getMessage());
            $messages[] = ['bad', 'Could not create the table. Check the database user has CREATE permission.'];
        }
    }

    if (isset($_POST['password'])) {
        $pw = (string) $_POST['password'];
        if (strlen($pw) < 12) {
            $messages[] = ['bad', 'Use at least 12 characters. A short password is the weakest part of any of this.'];
        } else {
            $hash = password_hash($pw, PASSWORD_DEFAULT);
        }
    }
}

$tableExists = false;
try {
    $tableExists = (bool) db()->query("SHOW TABLES LIKE 'posts'")->fetchColumn();
} catch (PDOException $e) {
    $messages[] = ['bad', 'Connected to PHP but not to the database. Check the credentials in kaya-config.php.'];
}
?>
<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Kaya Reset Clinic — setup</title>
<style>
  body{font:16px/1.55 system-ui,-apple-system,Segoe UI,sans-serif;max-width:720px;
    margin:40px auto;padding:0 20px;color:#1b1b1b;background:#fbfaf8}
  h1{font-size:24px} h2{font-size:18px;margin-top:32px}
  .ok{background:#e8f3ec;border-left:3px solid #2f6b4f;padding:10px 14px;margin:10px 0}
  .bad{background:#fbeaea;border-left:3px solid #a33;padding:10px 14px;margin:10px 0}
  code,pre{background:#f0ede8;padding:2px 6px;border-radius:4px;
    font:13px/1.5 ui-monospace,Menlo,Consolas,monospace;word-break:break-all}
  pre{padding:12px;white-space:pre-wrap}
  input[type=password]{width:100%;padding:10px;font-size:16px;
    border:1px solid #ccc;border-radius:6px}
  button{padding:10px 18px;font-size:15px;border:0;border-radius:999px;
    background:#1f3d33;color:#fff;cursor:pointer;margin-top:10px}
  .warn{background:#fff6e5;border-left:3px solid #c98a12;padding:12px 14px;margin:24px 0}
</style>
</head>
<body>
<h1>Kaya Reset Clinic — setup</h1>

<?php foreach ($messages as [$cls, $text]): ?>
  <p class="<?= e($cls) ?>"><?= e($text) ?></p>
<?php endforeach; ?>

<h2>1. The database table</h2>
<p>Status: <strong><?= $tableExists ? 'the posts table exists' : 'not created yet' ?></strong></p>
<form method="post">
  <button name="create_table" value="1">
    <?= $tableExists ? 'Create again (safe — it will not touch existing posts)' : 'Create the posts table' ?>
  </button>
</form>

<h2>2. The admin password</h2>
<p>Type the password Dr Sarika will sign in with. It is not stored or sent
   anywhere — this page turns it into a hash for you to paste into
   <code>kaya-config.php</code>.</p>
<form method="post">
  <input type="password" name="password" required minlength="12"
         autocomplete="new-password" placeholder="At least 12 characters">
  <button type="submit">Make the hash</button>
</form>

<?php if ($hash !== null): ?>
  <p class="ok">Put this in <code>kaya-config.php</code> as <code>admin_hash</code>:</p>
  <pre><?= e($hash) ?></pre>
<?php endif; ?>

<div class="warn">
  <strong>When both steps are done, delete this file</strong>
  (<code>public_html/inc/install.php</code>) and remove <code>setup_key</code>
  from the configuration. Nothing here is needed again, and a setup page left
  on a live site is a door with no reason to be there.
</div>
</body>
</html>
