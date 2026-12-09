<?php
/**
 * Shared start-up for everything server-rendered: the blog and the admin.
 *
 * Loads the configuration, opens the database and settles the session rules.
 * Every PHP entry point requires this first and nothing else touches the
 * connection directly.
 */

declare(strict_types=1);

// Errors go to the log, never to the visitor: a stack trace on a live page
// hands over file paths, database names and sometimes credentials.
ini_set('display_errors', '0');
ini_set('log_errors', '1');
error_reporting(E_ALL);

/**
 * The configuration lives OUTSIDE public_html, so that a server which has
 * stopped executing PHP — a misconfiguration, a half-finished upgrade — serves
 * no file containing the database password. Nothing inside public_html can be
 * trusted to stay unreadable.
 *
 * Searched for upwards rather than hard-coded, because the home directory
 * differs between hosts and this way the same code runs locally too.
 */
function kaya_config(): array
{
    static $config = null;
    if ($config !== null) {
        return $config;
    }
    $dir = __DIR__;
    for ($i = 0; $i < 6; $i++) {
        $dir = dirname($dir);
        $file = $dir . '/kaya-config.php';
        if (is_file($file)) {
            $config = require $file;
            // Trim the values that name things. A configuration file is typed
            // by hand, often in a web editor, and a space that slipped in
            // before a user name is invisible in the file and fatal at the
            // database: MySQL refuses ' kayarestclinic_user' as a different
            // user entirely, and says only "access denied". The password is
            // deliberately left alone — a space can be part of one.
            foreach (['db_host', 'db_name', 'db_user', 'site_url', 'admin_hash', 'setup_key'] as $k) {
                if (isset($config[$k]) && is_string($config[$k])) {
                    $config[$k] = trim($config[$k]);
                }
            }
            return $config;
        }
    }
    error_log('kaya: kaya-config.php not found above ' . __DIR__);
    http_response_code(500);
    exit('Configuration missing.');
}

function db(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }
    $c = kaya_config();
    try {
        $pdo = new PDO(
            sprintf('mysql:host=%s;dbname=%s;charset=utf8mb4', $c['db_host'], $c['db_name']),
            $c['db_user'],
            $c['db_pass'],
            [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                // Real prepared statements, not strings assembled by the
                // driver: with emulation on, a prepared query is still built
                // by interpolation and the protection is weaker than it looks.
                PDO::ATTR_EMULATE_PREPARES => false,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            ]
        );
    } catch (PDOException $e) {
        // The message carries the credentials. Log it, show nothing.
        error_log('kaya: database connection failed: ' . $e->getMessage());
        http_response_code(500);
        exit('The site is temporarily unavailable.');
    }
    return $pdo;
}

/** True when the request arrived over HTTPS, directly or through the host's proxy. */
function kaya_is_https(): bool
{
    return (($_SERVER['HTTPS'] ?? '') === 'on')
        || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
}

/**
 * Sessions are only started where one is needed — the admin — so a reader of
 * the blog is never given a cookie, and the pages stay cacheable.
 */
function kaya_session(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        // Not readable from JavaScript, so a script injected into a page
        // cannot read the session out of the cookie jar.
        'httponly' => true,
        // Not sent over plain http. The site redirects to https anyway, but a
        // single request that slipped through would otherwise expose it.
        'secure' => kaya_is_https(),
        // Lax, not None: the cookie is not sent with a request another site
        // makes on the visitor's behalf, which is what CSRF relies on.
        'samesite' => 'Lax',
    ]);
    session_name('kaya_admin');
    session_start();
}

date_default_timezone_set('Europe/London');
