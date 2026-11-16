<?php
/**
 * "Stay in touch" sign-ups, emailed to the clinic.
 *
 * The form used to show "Thank you — you're on the list" and throw the details
 * away: there was no mailing-list provider behind it and nothing was sent
 * anywhere. This is the smallest thing that actually delivers them, using the
 * PHP that comes with the cPanel hosting, so no third-party service sees the
 * subscriber's name and address and nothing has to be signed up for.
 *
 * The destination address lives here rather than in the React code, because
 * everything in the React code is published in the JavaScript bundle where
 * address harvesters read it. This file is executed by the server and never
 * sent to the browser.
 *
 * When Dr Sarika chooses a mailing-list provider, this is the piece that gets
 * replaced: the form posts here, so only this file needs to change.
 */

header('Content-Type: application/json; charset=utf-8');

// Where the sign-ups go. Supplied 16 November 2026.
const TO = 'drsarika@midlife-reset.org';

// The envelope sender has to be at the domain actually sending the mail, or
// SPF fails and the message is filed as spam. kayaresetclinic.co.uk publishes
// "v=spf1 +a +mx +ip4:135.181.219.236 ~all", so mail leaving this server
// passes as long as the From address is local to it. The subscriber's own
// address goes in Reply-To, where it belongs.
const FROM = 'no-reply@kayaresetclinic.co.uk';

const MAX_NAME = 120;
const MAX_EMAIL = 190;

function fail(string $message, int $status = 400): void
{
    http_response_code($status);
    echo json_encode(['ok' => false, 'error' => $message]);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    fail('Method not allowed.', 405);
}

/*
 * A header is one line. A newline in a value lets anyone who can post to this
 * script append headers of their own — a Bcc to a mailing list of their
 * choosing, with this server's reputation behind it. Every value that reaches
 * a header is rejected outright if it contains one, rather than stripped,
 * because a name with a newline in it was never typed by a person.
 */
function hasBreak(string $value): bool
{
    return preg_match('/[\r\n]/', $value) === 1;
}

$name  = trim((string) ($_POST['name'] ?? ''));
$email = trim((string) ($_POST['email'] ?? ''));

// A field the form keeps off screen and a person never fills in. Bots fill
// every input they find, so anything here means this was not a person. It
// answers with the ordinary success message: a bot told it was blocked tries
// something else, one told it succeeded moves on.
if (trim((string) ($_POST['website'] ?? '')) !== '') {
    echo json_encode(['ok' => true]);
    exit;
}

if ($name === '' || $email === '') {
    fail('Please give your name and email address.');
}
if (mb_strlen($name) > MAX_NAME || mb_strlen($email) > MAX_EMAIL) {
    fail('That name or email address is too long.');
}
if (hasBreak($name) || hasBreak($email)) {
    fail('That name or email address cannot be used.');
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    fail('That email address does not look right.');
}

/*
 * A plain throttle: one sign-up per address every thirty seconds. It is not a
 * defence against a determined flood — that needs the host's own rate
 * limiting — but it stops a stuck form or an impatient double-click filling
 * the inbox with the same person twice.
 */
$stamp = sys_get_temp_dir() . '/krc-sub-' . sha1(strtolower($email));
if (is_file($stamp) && (time() - (int) filemtime($stamp)) < 30) {
    echo json_encode(['ok' => true]);
    exit;
}
@touch($stamp);

$sentAt = gmdate('j F Y, H:i') . ' UTC';
$source = $_SERVER['HTTP_REFERER'] ?? 'unknown page';
if (hasBreak($source)) {
    $source = 'unknown page';
}

$body = "New 'Stay in touch' sign-up from kayaresetclinic.co.uk\n\n"
      . "Name:   {$name}\n"
      . "Email:  {$email}\n\n"
      . "Sent:   {$sentAt}\n"
      . "Page:   {$source}\n\n"
      . "Reply to this message to answer them directly.\n";

// mb_encode_mimeheader keeps a name with an accent in it readable rather than
// arriving as raw bytes; the quotes let a name containing a comma through.
$fromName = mb_encode_mimeheader('Kaya Reset Clinic', 'UTF-8');
$replyTo  = mb_encode_mimeheader($name, 'UTF-8');

$headers = [
    'From: "' . $fromName . '" <' . FROM . '>',
    'Reply-To: "' . $replyTo . '" <' . $email . '>',
    'Content-Type: text/plain; charset=UTF-8',
    'MIME-Version: 1.0',
    'X-Mailer: kayaresetclinic.co.uk',
];

$subject = mb_encode_mimeheader('Stay in touch sign-up: ' . $name, 'UTF-8');

// The fifth argument sets the envelope sender. Without it the server sends as
// the web user (something like user@server.hostingcompany.com), which fails
// the domain's SPF record and lands the message in spam.
$sent = @mail(TO, $subject, $body, implode("\r\n", $headers), '-f' . FROM);

if (!$sent) {
    error_log('kayaresetclinic: sign-up mail failed for ' . $email);
    fail('Sorry — something went wrong. Please try again in a moment.', 500);
}

echo json_encode(['ok' => true]);
