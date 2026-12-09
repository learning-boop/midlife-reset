<?php
/**
 * The admin login: one account, Dr Sarika's.
 *
 * The password is never stored — only a hash of it, in the configuration file
 * outside public_html. inc/install.php prints the hash to paste there.
 */

declare(strict_types=1);

require_once __DIR__ . '/boot.php';

/** Sends the visitor to the login page unless they are already signed in. */
function require_login(): void
{
    kaya_session();
    if (!empty($_SESSION['admin'])) {
        // A session that has sat idle all day is more likely to be an
        // unattended laptop than Dr Sarika still working.
        if (time() - (int) ($_SESSION['seen'] ?? 0) > 8 * 3600) {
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
    return !empty($_SESSION['admin']);
}

/**
 * Checks a password and signs the visitor in.
 *
 * Throttled by a counter in the session and a short wait on every attempt:
 * without one, a password can be guessed at thousands of tries a second.
 * This is not a substitute for a strong password, it buys time.
 */
function attempt_login(string $password): bool
{
    kaya_session();
    $c = kaya_config();

    $fails = (int) ($_SESSION['fails'] ?? 0);
    $until = (int) ($_SESSION['locked_until'] ?? 0);
    if ($until > time()) {
        return false;
    }

    // password_verify compares in constant time, so the answer cannot be
    // worked out from how long the comparison took.
    if (password_verify($password, (string) ($c['admin_hash'] ?? ''))) {
        // A new identifier on sign-in, so a session id an attacker planted
        // beforehand is not the one that ends up signed in.
        session_regenerate_id(true);
        $_SESSION['admin'] = true;
        $_SESSION['seen'] = time();
        unset($_SESSION['fails'], $_SESSION['locked_until']);
        return true;
    }

    $fails++;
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
