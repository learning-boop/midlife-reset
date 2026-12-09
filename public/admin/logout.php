<?php
/** Signs out and returns to the login page. */
declare(strict_types=1);
require_once __DIR__ . '/../inc/auth.php';
logout();
header('Location: /admin/');
exit;
