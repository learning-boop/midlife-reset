<?php
/**
 * The account page: change the sign-in address, or the password.
 *
 * Both ask for the current password first. A signed-in session left open on
 * an unattended laptop should not be enough to take the account over — and
 * changing the address is as complete a takeover as changing the password,
 * since it is what a reset would be sent to.
 */

declare(strict_types=1);

require_once __DIR__ . '/../inc/auth.php';
require_once __DIR__ . '/../inc/html.php';
require_once __DIR__ . '/../inc/admin-ui.php';

require_login();

$me = current_admin();
if (!$me) {
    // The row was deleted underneath the session.
    logout();
    header('Location: /admin/');
    exit;
}

$errors = [];
$done = '';

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
    check_csrf();
    $action = (string) ($_POST['action'] ?? '');
    $current = (string) ($_POST['current_password'] ?? '');

    if (!password_verify($current, (string) $me['password_hash'])) {
        // Slow the answer, as the login does, so this cannot be used as a
        // quicker way to guess the password than the login page.
        usleep(400000);
        $errors[] = 'That is not your current password.';
    } elseif ($action === 'email') {
        $problem = set_admin_email((int) $me['id'], (string) ($_POST['email'] ?? ''));
        if ($problem) {
            $errors[] = $problem;
        } else {
            flash('Your sign-in address has been changed.');
            header('Location: /admin/account.php');
            exit;
        }
    } elseif ($action === 'password') {
        $new = (string) ($_POST['new_password'] ?? '');
        $again = (string) ($_POST['new_password2'] ?? '');
        $problem = password_problem($new, $again);
        if ($problem) {
            $errors[] = $problem;
        } elseif ($new === $current) {
            $errors[] = 'That is the password you already have.';
        } else {
            set_admin_password((int) $me['id'], $new);
            // A fresh session identifier, so any other session that was open
            // with the old password is left behind.
            kaya_session();
            session_regenerate_id(true);
            flash('Your password has been changed.');
            header('Location: /admin/account.php');
            exit;
        }
    }
    $me = current_admin() ?: $me;
}

admin_head('Account');
admin_bar(true, 'account');
?>
<main>
  <div class="wrap">
    <h1>Your account</h1>
    <p class="lede">The address and password you sign in with.</p>

    <?php show_flash(); ?>
    <?php foreach ($errors as $err): ?>
      <p class="note bad"><?= e($err) ?></p>
    <?php endforeach; ?>

    <div class="account-grid">

      <div class="panel">
        <div class="panel-head"><h2>Sign-in address</h2></div>
        <div class="panel-body">
          <form method="post">
            <?= csrf_field() ?>
            <input type="hidden" name="action" value="email">

            <label for="email">Email address</label>
            <input type="email" id="email" name="email" required
                   autocomplete="username" value="<?= e((string) $me['email']) ?>">
            <p class="hint">This is what you type to sign in. Nothing is sent to it.</p>

            <label for="cur1">Your current password</label>
            <input type="password" id="cur1" name="current_password" required
                   autocomplete="current-password">
            <p class="hint">Asked for because changing this address would change who can get in.</p>

            <div class="row" style="margin-top:20px">
              <button class="btn" type="submit">Save the address</button>
            </div>
          </form>
        </div>
      </div>

      <div class="panel">
        <div class="panel-head"><h2>Password</h2></div>
        <div class="panel-body">
          <form method="post" id="pwform">
            <?= csrf_field() ?>
            <input type="hidden" name="action" value="password">

            <label for="cur2">Your current password</label>
            <input type="password" id="cur2" name="current_password" required
                   autocomplete="current-password">

            <label for="new1">New password</label>
            <input type="password" id="new1" name="new_password" required minlength="12"
                   autocomplete="new-password">
            <p class="hint" id="pw-hint">
              At least 12 characters. Length does more than punctuation — three or four
              unrelated words are stronger than one word with symbols in it, and easier
              to remember.
            </p>

            <label for="new2">New password again</label>
            <input type="password" id="new2" name="new_password2" required minlength="12"
                   autocomplete="new-password">
            <p class="hint" id="pw-match"></p>

            <div class="row" style="margin-top:20px">
              <button class="btn" type="submit">Change the password</button>
            </div>
          </form>
        </div>
      </div>

    </div>

    <div class="panel">
      <div class="panel-head"><h2>About this account</h2></div>
      <div class="panel-body">
        <dl class="facts">
          <dt>Signing in as</dt><dd><?= e((string) $me['email']) ?></dd>
          <dt>Password last changed</dt><dd><?= e(pretty_date((string) $me['updated_at'])) ?></dd>
          <dt>Account created</dt><dd><?= e(pretty_date((string) $me['created_at'])) ?></dd>
        </dl>
        <p class="hint" style="margin-top:14px">
          The password is stored only as a hash, so nobody — including us — can read it
          back. If it is ever forgotten it has to be replaced, not recovered.
        </p>
      </div>
    </div>
  </div>
</main>
<script>
(function () {
  // Say whether the two match while typing, rather than after a failed save.
  var a = document.getElementById('new1');
  var b = document.getElementById('new2');
  var out = document.getElementById('pw-match');
  function check() {
    if (b.value === '') { out.textContent = ''; return; }
    var same = a.value === b.value;
    out.textContent = same ? 'They match.' : 'These two are not the same yet.';
    out.style.color = same ? '#2f6b4f' : '#c16a4b';
  }
  a.addEventListener('input', check);
  b.addEventListener('input', check);
})();
</script>
<?php admin_foot(); ?>
