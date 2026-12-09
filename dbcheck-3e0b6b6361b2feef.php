<?php
/**
 * TEMPORARY. Delete after use.
 *
 * Says why the blog cannot reach the database, in plain words. Guarded by its
 * own unguessable filename rather than a key in the address — a query string
 * mangles anything with #, & or % in it, which is the trap we already hit.
 *
 * It prints the database name, the user and MySQL's own message. It never
 * prints the password.
 */
declare(strict_types=1);
header('Content-Type: text/plain; charset=utf-8');
header('X-Robots-Tag: noindex, nofollow');

$dir = __DIR__;
$config = null;
$found = null;
for ($i = 0; $i < 6; $i++) {
    $dir = dirname($dir);
    if (is_file($dir . '/kaya-config.php')) {
        $found = $dir . '/kaya-config.php';
        $config = require $found;
        break;
    }
}

if (!$config) {
    exit("FAIL: no kaya-config.php found above " . __DIR__ . "\n"
       . "It must sit one level above public_html.\n");
}

echo "config file : {$found}\n";
echo "db_host     : " . ($config['db_host'] ?? '(missing)') . "\n";
echo "db_name     : " . ($config['db_name'] ?? '(missing)') . "\n";
echo "db_user     : " . ($config['db_user'] ?? '(missing)') . "\n";
echo "db_pass     : " . (($config['db_pass'] ?? '') === '' ? '(EMPTY — that is the problem)' : '(set, ' . strlen((string)$config['db_pass']) . ' characters)') . "\n";
echo "site_url    : " . ($config['site_url'] ?? '(missing)') . "\n";
echo "admin_hash  : " . (strpos((string)($config['admin_hash'] ?? ''), '$2y$') === 0 ? 'looks like a real hash' : 'NOT a hash yet — still the placeholder?') . "\n";
echo str_repeat('-', 52) . "\n";

try {
    $pdo = new PDO(
        sprintf('mysql:host=%s;dbname=%s;charset=utf8mb4', $config['db_host'], $config['db_name']),
        $config['db_user'],
        $config['db_pass'],
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
    );
    echo "CONNECTED.\n";
    $n = $pdo->query("SELECT COUNT(*) FROM posts")->fetchColumn();
    echo "posts table found, {$n} row(s).\n";
    echo "\nEverything is in order. Delete this file.\n";
} catch (PDOException $e) {
    echo "COULD NOT CONNECT.\n\nMySQL says:\n  " . $e->getMessage() . "\n\n";
    $m = $e->getMessage();
    if (stripos($m, 'Access denied') !== false) {
        echo "That means the user name or password is wrong, OR the user was\n"
           . "never added to this database. In cPanel -> MySQL Databases, scroll\n"
           . "to 'Add User To Database', pick both, tick ALL PRIVILEGES and press\n"
           . "Make Changes. Creating the user is not the same as granting it.\n";
    } elseif (stripos($m, 'Unknown database') !== false) {
        echo "That database does not exist under that exact name. cPanel adds a\n"
           . "prefix: it will be like 'kayarese_blog', not 'blog'.\n";
    } elseif (stripos($m, "doesn't exist") !== false || stripos($m, 'Base table') !== false) {
        echo "Connected, but the posts table is missing from THIS database —\n"
           . "check you ran the SQL against the same one named above.\n";
    }
}
