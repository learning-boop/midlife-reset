<?php
/**
 * Receives a picture from the editor and returns the address to use.
 *
 * A public form that writes files to the web root is the most dangerous thing
 * on any site, so this is deliberately narrow:
 *
 *   - it refuses anyone not signed in, and any request without a CSRF token;
 *   - it believes nothing the browser says about the file. The name and the
 *     declared type are attacker-chosen; only what the bytes actually are
 *     counts, which is what getimagesize reports;
 *   - the uploaded name is discarded entirely and a random one issued, so a
 *     file cannot be called .htaccess, or shell.php, or ../../index.html;
 *   - the extension comes from the detected type, never from the upload;
 *   - and the folder it writes to refuses to execute anything, so a PHP
 *     script dressed as a photograph is an inert file rather than a shell.
 */

declare(strict_types=1);

require_once __DIR__ . '/../inc/auth.php';
require_once __DIR__ . '/../inc/html.php';

header('Content-Type: application/json; charset=utf-8');

function fail(string $message, int $status = 400): never
{
    http_response_code($status);
    echo json_encode(['ok' => false, 'error' => $message]);
    exit;
}

if (!is_logged_in()) {
    fail('Your session has ended. Reload the page and sign in again.', 403);
}
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    fail('Method not allowed.', 405);
}
kaya_session();
$token = (string) ($_POST['csrf'] ?? '');
if ($token === '' || !hash_equals((string) ($_SESSION['csrf'] ?? ''), $token)) {
    fail('Your session expired. Reload the page and try again.', 400);
}

$file = $_FILES['file'] ?? null;
if (!$file || !is_uploaded_file($file['tmp_name'] ?? '')) {
    fail('No file arrived.');
}

// The upload may have failed before it reached here — most often because it
// was larger than the server allows, which is worth saying plainly rather
// than reporting as a generic error.
if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
    $tooBig = in_array($file['error'], [UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE], true);
    fail($tooBig
        ? 'That picture is larger than the server will accept. Try one under 5 MB.'
        : 'The upload did not finish. Please try again.');
}

const MAX_BYTES = 6 * 1024 * 1024;
if (($file['size'] ?? 0) > MAX_BYTES) {
    fail('That picture is over 6 MB. Please use a smaller one.');
}

// The only question that matters: what are the bytes? A file called
// photo.jpg, declared as image/jpeg by the browser, can be anything at all.
$info = @getimagesize($file['tmp_name']);
if ($info === false) {
    fail('That file is not an image.');
}

$allowed = [
    IMAGETYPE_JPEG => 'jpg',
    IMAGETYPE_PNG => 'png',
    IMAGETYPE_WEBP => 'webp',
    IMAGETYPE_GIF => 'gif',
];
$ext = $allowed[$info[2]] ?? null;
if ($ext === null) {
    fail('Use a JPEG, PNG, WebP or GIF.');
}

// A picture wider than this is being sent straight from a camera or phone and
// will cost a reader seconds of loading for detail no screen will show.
if ($info[0] > 4000 || $info[1] > 4000) {
    fail('That picture is very large (' . $info[0] . '×' . $info[1] . '). Please resize it to about 1600px wide first.');
}

$dir = dirname(__DIR__) . '/uploads/articles';
if (!is_dir($dir) && !@mkdir($dir, 0755, true) && !is_dir($dir)) {
    error_log('kaya upload: cannot create ' . $dir);
    fail('The uploads folder is missing and could not be created. Create public_html/uploads/articles and make it writable.', 500);
}
if (!is_writable($dir)) {
    fail('The uploads folder is not writable. In cPanel set public_html/uploads/articles to 755.', 500);
}

// The name is ours, not theirs: date for ordering, random for uniqueness,
// extension from what the bytes proved to be.
$name = date('Y-m') . '-' . bin2hex(random_bytes(8)) . '.' . $ext;
$target = $dir . '/' . $name;

if (!move_uploaded_file($file['tmp_name'], $target)) {
    error_log('kaya upload: move failed to ' . $target);
    fail('Could not save the picture. Please try again.', 500);
}
@chmod($target, 0644);

echo json_encode([
    'ok' => true,
    'url' => '/uploads/articles/' . $name,
    'width' => $info[0],
    'height' => $info[1],
]);
