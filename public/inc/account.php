<?php
/**
 * The admin account: who may sign in, and with what.
 *
 * This used to be a single hash in kaya-config.php. That is fine for a
 * password nobody changes, and useless for one Dr Sarika can change herself —
 * a web page cannot sensibly rewrite a PHP file sitting above the web root,
 * and should not be able to. So the account lives in the database, and the
 * configuration keeps only the credentials used to create it the first time.
 *
 * The table wins once it has a row. A hash left behind in the configuration
 * does nothing after that, which matters: changing the password here must
 * actually change it, not be quietly overridden on the next request.
 */

declare(strict_types=1);

require_once __DIR__ . '/boot.php';

/**
 * Creates the table if it is missing and seeds the first account from the
 * configuration. Called from the login path only, never from a public page.
 *
 * Returns an error string to show the person, or null when all is well. It
 * returns rather than throws because the one place this fails — no email in
 * the configuration — needs saying in words on the login screen, not logging
 * where nobody will look while they are locked out.
 */
function ensure_admin_account(): ?string
{
    try {
        db()->exec(
            "CREATE TABLE IF NOT EXISTS admin_users (
                id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
                email VARCHAR(190) NOT NULL,
                password_hash VARCHAR(255) NOT NULL,
                created_at DATETIME NOT NULL,
                updated_at DATETIME NOT NULL,
                UNIQUE KEY uniq_email (email)
             ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci"
        );
    } catch (PDOException $e) {
        error_log('kaya account: cannot create admin_users: ' . $e->getMessage());
        return 'The sign-in table is missing and could not be created. '
             . 'Check the database user has CREATE permission.';
    }

    if ((int) db()->query('SELECT COUNT(*) FROM admin_users')->fetchColumn() > 0) {
        return null;
    }

    // Empty table: this is the first run after the change. Seed it from the
    // configuration, which is where the account lived until now.
    $c = kaya_config();
    $email = strtolower(trim((string) ($c['admin_email'] ?? '')));
    $hash = (string) ($c['admin_hash'] ?? '');

    if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        return 'No sign-in address is set yet. Add a line to kaya-config.php — '
             . "'admin_email' => 'her@address.co.uk', — using the address she "
             . 'should sign in with, then reload this page.';
    }
    if (strpos($hash, '$2y$') !== 0) {
        return 'The password in kaya-config.php is not a hash. Generate one and '
             . "set it as 'admin_hash', then reload this page.";
    }

    $now = date('Y-m-d H:i:s');
    db()->prepare(
        'INSERT INTO admin_users (email, password_hash, created_at, updated_at)
         VALUES (:e, :h, :c, :u)'
    )->execute([':e' => $email, ':h' => $hash, ':c' => $now, ':u' => $now]);

    return null;
}

/**
 * Both lookups tolerate the table not being there.
 *
 * It can happen: a session outlives the database it was made against, which
 * is ordinary when a site is restored from a backup or moved between hosts.
 * Left to throw, the page answers 500 and the person cannot even reach the
 * login screen to fix it. Treating it as "no such account" sends them there
 * instead, which is both true and recoverable.
 */
function admin_by_email(string $email): ?array
{
    try {
        $st = db()->prepare('SELECT * FROM admin_users WHERE email = :e LIMIT 1');
        $st->execute([':e' => strtolower(trim($email))]);
        return $st->fetch() ?: null;
    } catch (PDOException $e) {
        error_log('kaya account: lookup by email failed: ' . $e->getMessage());
        return null;
    }
}

function admin_by_id(int $id): ?array
{
    try {
        $st = db()->prepare('SELECT * FROM admin_users WHERE id = :id LIMIT 1');
        $st->execute([':id' => $id]);
        return $st->fetch() ?: null;
    } catch (PDOException $e) {
        error_log('kaya account: lookup by id failed: ' . $e->getMessage());
        return null;
    }
}

/** The signed-in account, or null. */
function current_admin(): ?array
{
    kaya_session();
    $id = (int) ($_SESSION['admin_id'] ?? 0);
    return $id > 0 ? admin_by_id($id) : null;
}

/**
 * What a password must be before it is accepted. Length does more for a
 * password than any rule about punctuation, so that is what is asked for.
 */
function password_problem(string $password, string $again): ?string
{
    if (strlen($password) < 12) {
        return 'Use at least 12 characters. Length matters more than symbols — '
             . 'three or four unrelated words are both stronger and easier to remember.';
    }
    if ($password !== $again) {
        return 'The two new passwords are not the same.';
    }
    return null;
}

function set_admin_password(int $id, string $password): void
{
    db()->prepare('UPDATE admin_users SET password_hash = :h, updated_at = :u WHERE id = :id')
        ->execute([
            ':h' => password_hash($password, PASSWORD_DEFAULT),
            ':u' => date('Y-m-d H:i:s'),
            ':id' => $id,
        ]);
}

/** Returns an error string, or null on success. */
function set_admin_email(int $id, string $email): ?string
{
    $email = strtolower(trim($email));
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        return 'That does not look like an email address.';
    }
    $existing = admin_by_email($email);
    if ($existing && (int) $existing['id'] !== $id) {
        return 'Another account already uses that address.';
    }
    db()->prepare('UPDATE admin_users SET email = :e, updated_at = :u WHERE id = :id')
        ->execute([':e' => $email, ':u' => date('Y-m-d H:i:s'), ':id' => $id]);
    return null;
}
