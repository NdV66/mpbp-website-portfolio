<?php

declare(strict_types=1);

// Deployed as `www/api/challenge.php`; `.htaccess` maps `/api/challenge` to it. The form asks for a
// challenge when the visitor starts filling it in (see be/php/app/src/Challenge.php).

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'GET') {
    header('Allow: GET');
    http_response_code(405);
    echo '{"ok":false}';
    exit;
}

try {
    require dirname(__DIR__, 2) . '/mpbp-api/bootstrap.php';
    [$status, $body] = mpbp_handler()->issueChallenge($_SERVER);
} catch (Throwable $error) {
    // The kind of error only: a message may quote a password.
    error_log('challenge: unexpected error: ' . $error::class);
    $status = 500;
    $body = ['ok' => false];
}

http_response_code($status);
echo json_encode($body, JSON_THROW_ON_ERROR);
