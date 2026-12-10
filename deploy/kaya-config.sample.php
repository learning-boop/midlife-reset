<?php
/**
 * TEMPLATE — copy this to the server, fill it in, and rename it kaya-config.php.
 *
 * WHERE IT GOES: one level ABOVE public_html.
 *
 *     /home/<cpanel-user>/kaya-config.php      <- here
 *     /home/<cpanel-user>/public_html/         <- the website
 *
 * Not inside public_html. If PHP ever stops running — a failed upgrade, a
 * broken handler, a mistyped .htaccess — Apache falls back to serving files as
 * plain text, and a configuration file inside the web root would then hand the
 * database password to anyone who asked for it by name. Outside the web root
 * there is no address that reaches it at all.
 *
 * This sample is safe to keep in the repository. The real one must never be
 * committed: .gitignore already refuses a file called kaya-config.php.
 */

return [
    // cPanel → MySQL Databases. The names it gives you are prefixed with the
    // cPanel account, e.g. kayarese_blog and kayarese_bloguser.
    'db_host' => 'localhost',
    'db_name' => 'REPLACE_database_name',
    'db_user' => 'REPLACE_database_user',
    'db_pass' => 'REPLACE_database_password',

    // Used for canonical addresses, the sitemap and link previews. No
    // trailing slash. Change it if the site ever moves again.
    'site_url' => 'https://kayaresetclinic.co.uk',

    // The address and password used to CREATE the admin account the first
    // time the admin is opened after this change. From then on the account
    // lives in the database and is changed from Account inside the admin —
    // these two lines do nothing once that row exists.
    'admin_email' => 'drsarika@kayaresetclinic.co.uk',

    // Hashed. Never the password itself.
    // inc/install.php makes this for you — see the deployment notes.
    'admin_hash' => 'REPLACE_with_the_hash_from_install.php',

    // Only needed while setting up: inc/install.php refuses to open without
    // it. Delete this line, and the install.php file, once the site is live.
    'setup_key' => 'REPLACE_with_a_long_random_string',
];
