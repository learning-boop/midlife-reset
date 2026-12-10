<?php
/**
 * Sign in, then the list of articles.
 *
 * One page for both because they are the same door: signed out it is a login
 * form, signed in it is the list.
 */

declare(strict_types=1);

require_once __DIR__ . '/../inc/auth.php';
require_once __DIR__ . '/../inc/html.php';
require_once __DIR__ . '/../inc/admin-ui.php';
require_once __DIR__ . '/../inc/posts.php';

kaya_session();

/* ── signing in ──────────────────────────────────────────────────────── */
if (!is_logged_in()) {
    $error = '';
    // Creates the table and seeds the first account from the configuration if
    // this is the first run since the account moved into the database.
    $setupProblem = ensure_admin_account();

    if (!$setupProblem && ($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
        check_csrf();
        $wait = lockout_remaining();
        if ($wait > 0) {
            $error = 'Too many attempts. Try again in ' . ceil($wait / 60) . ' minutes.';
        } elseif (attempt_login((string) ($_POST['email'] ?? ''), (string) ($_POST['password'] ?? ''))) {
            // Redirect rather than render, so a refresh does not repost the
            // password, and only to a path on this site — an open redirect
            // here would be a gift to a phishing page.
            $next = (string) ($_GET['next'] ?? '/admin/');
            if ($next === '' || $next[0] !== '/' || substr($next, 0, 2) === '//') {
                $next = '/admin/';
            }
            header('Location: ' . $next);
            exit;
        } else {
            // One message for both, so a wrong address and a wrong password
            // are indistinguishable. Saying "no such account" would tell
            // somebody which addresses exist.
            $error = 'That address and password do not match an account.';
        }
    }

    admin_head('Sign in');
    ?>
    <div class="signin">
      <div class="signin-card">
        <div class="signin-brand">
          <img src="/logo-mark.png" alt="" width="44" height="44">
          <div>
            <div class="signin-name">Kaya <em>Reset</em> Clinic</div>
            <div class="signin-sub">Articles</div>
          </div>
        </div>

        <?php if ($setupProblem): ?>
          <p class="note bad"><?= e($setupProblem) ?></p>
        <?php elseif ($error !== ''): ?>
          <p class="note bad"><?= e($error) ?></p>
        <?php endif; ?>

        <?php if (!$setupProblem): ?>
        <form method="post">
          <?= csrf_field() ?>
          <label for="em">Email address</label>
          <input type="email" id="em" name="email" required autofocus
                 autocomplete="username" placeholder="you@kayaresetclinic.co.uk"
                 value="<?= e((string) ($_POST['email'] ?? '')) ?>">

          <label for="pw">Password</label>
          <input type="password" id="pw" name="password" required
                 autocomplete="current-password">

          <button class="btn signin-go" type="submit">Sign in</button>
        </form>
        <?php endif; ?>
      </div>

      <p class="signin-foot">
        <a href="/" target="_blank" rel="noopener">kayaresetclinic.co.uk</a>
      </p>
    </div>
    <?php
    admin_foot();
    exit;
}

/* ── the list ────────────────────────────────────────────────────────── */
require_login();

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST' && ($_POST['action'] ?? '') === 'delete') {
    check_csrf();
    $id = (int) ($_POST['id'] ?? 0);
    if ($id > 0) {
        delete_post($id);
        flash('That article has been deleted.');
    }
    header('Location: /admin/');
    exit;
}

$posts = all_posts();
$live = 0;
foreach ($posts as $p) {
    if ($p['status'] === 'published') {
        $live++;
    }
}

admin_head('Articles');
admin_bar(true, 'articles');
?>
<main>
  <div class="wrap">
    <h1>Articles</h1>
    <p class="lede">
      <?= count($posts) ?> in all · <?= $live ?> published.
      Each published article is added to the sitemap automatically.
    </p>
    <?php show_flash(); ?>

    <div class="row" style="margin:0 0 18px">
      <a class="btn" href="/admin/edit.php">Write a new article</a>
    </div>

    <?php if (!$posts): ?>
      <div class="panel">
        <p class="empty">
          Nothing written yet. The first article is the hardest; after that it is a habit.
        </p>
      </div>
    <?php else: ?>
      <div class="panel">
      <div class="panel-head"><h2>All articles</h2><span class="aside">newest first</span></div>
      <table>
        <thead>
          <tr>
            <th>Title</th>
            <th>Status</th>
            <th class="hide-sm">Date</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <?php foreach ($posts as $p): ?>
            <tr>
              <td>
                <a href="/admin/edit.php?id=<?= (int) $p['id'] ?>"><?= e($p['title']) ?></a>
                <div class="hint">/articles/<?= e($p['slug']) ?></div>
              </td>
              <td>
                <span class="tag <?= $p['status'] === 'published' ? 'live' : 'draft' ?>">
                  <?= $p['status'] === 'published' ? 'Published' : 'Draft' ?>
                </span>
              </td>
              <td class="hide-sm">
                <?= e(pretty_date((string) ($p['published_at'] ?: $p['updated_at']))) ?>
              </td>
              <td class="actions-cell">
                <?php if ($p['status'] === 'published'): ?>
                  <a href="/articles/<?= e($p['slug']) ?>" target="_blank" rel="noopener">View</a> ·
                <?php endif; ?>
                <a href="/admin/edit.php?id=<?= (int) $p['id'] ?>">Edit</a>
              </td>
            </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
      </div>
    <?php endif; ?>
  </div>
</main>
<?php admin_foot(); ?>
