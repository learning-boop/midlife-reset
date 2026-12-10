<?php
/**
 * Signing in and out.
 *
 * The account itself — who may sign in, and with what — lives in the database;
 * see account.php. This file is only about the session around it.
 */

declare(strict_types=1);

require_once __DIR__ . '/boot.php';
require_once __DIR__ . '/account.php';

/** Sends the visitor to the login page unless they are already signed in. */
function require_login(): void
{
    kaya_session();
    if (!empty($_SESSION['admin_id'])) {
        // A session that has sat idle all day is more likely to be an
        // unattended laptop than Dr Sarika still working.
        if (time() - (int) ($_SESSION['seen'] ?? 0) > 8 * 3600) {
            logout();
        } elseif (current_admin() === null) {
            // The account behind this session is gone — a restored database,
            // a moved host, a deleted row. End the session rather than carry
            // a signed-in state that no longer refers to anybody.
            logout();
        } else {
            $_SESSION['seen'] = time();
            return;
        }
    }
    header('Location: /admin/?next=' . rawurlencode($_SERVER['REQUEST_URI'] ?? '/admin/'));
    exit;
}

function is_logged_in(): bool
{
    kaya_session();
    return !empty($_SESSION['admin_id']);
}

/**
 * Checks an address and password, and signs the person in.
 *
 * Throttled by a counter in the session and a short wait on every attempt.
 * Worth being honest about what that does: the counter lives in the session,
 * so discarding the cookie resets it. It stops a person guessing and stops a
 * stuck form hammering the server; it does not stop a determined attacker,
 * which would need a record kept server-side against the address and the IP.
 */
function attempt_login(string $email, string $password): bool
{
    kaya_session();

    if ((int) ($_SESSION['locked_until'] ?? 0) > time()) {
        return false;
    }

    $account = admin_by_email($email);

    // Verify against a dummy hash when the address is unknown, so that a wrong
    // address and a wrong password take the same time to answer. Returning
    // early on an unknown address would let someone learn which addresses
    // exist just by timing the replies.
    $hash = $account['password_hash']
        ?? '$2y$10$usesomesillystringfoabcdefghijklmnopqrstuvwxyz0123456789ab';

    if (password_verify($password, $hash) && $account) {
        // A new identifier on sign-in, so a session id planted beforehand is
        // not the one that ends up signed in.
        session_regenerate_id(true);
        $_SESSION['admin_id'] = (int) $account['id'];
        $_SESSION['seen'] = time();
        unset($_SESSION['fails'], $_SESSION['locked_until']);

        // Rehash if PHP's default cost has moved on since this was set.
        if (password_needs_rehash($hash, PASSWORD_DEFAULT)) {
            set_admin_password((int) $account['id'], $password);
        }
        return true;
    }

    $fails = (int) ($_SESSION['fails'] ?? 0) + 1;
    $_SESSION['fails'] = $fails;
    if ($fails >= 5) {
        $_SESSION['locked_until'] = time() + 900;
        $_SESSION['fails'] = 0;
    }
    usleep(400000);
    return false;
}

/** Seconds left on a lockout, or 0. */
function lockout_remaining(): int
{
    kaya_session();
    return max(0, (int) ($_SESSION['locked_until'] ?? 0) - time());
}

function logout(): void
{
    kaya_session();
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $p = session_get_cookie_params();
        setcookie(session_name(), '', time() - 42000, $p['path'], $p['domain'], $p['secure'], $p['httponly']);
    }
    session_destroy();
}

/**
 * A token tying a form to this session.
 *
 * Without it, another site can make the browser post to the admin — the
 * session cookie rides along and the request looks genuine. SameSite=Lax
 * already blocks most of that; this covers the rest, and costs nothing.
 */
function csrf_token(): string
{
    kaya_session();
    if (empty($_SESSION['csrf'])) {
        $_SESSION['csrf'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf'];
}

function csrf_field(): string
{
    return '<input type="hidden" name="csrf" value="' . e(csrf_token()) . '">';
}

/** Stops the request unless the posted token matches this session's. */
function check_csrf(): void
{
    kaya_session();
    $sent = (string) ($_POST['csrf'] ?? '');
    if ($sent === '' || !hash_equals((string) ($_SESSION['csrf'] ?? ''), $sent)) {
        http_response_code(400);
        exit('Your session expired. Go back, reload the page and try again.');
    }
}
