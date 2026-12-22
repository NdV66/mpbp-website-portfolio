<?php

declare(strict_types=1);

// Deployed as `www/api/enquiry.php`; the application sits one level above `www`, in `mpbp-api/`.
// `.htaccess` maps `/api/enquiry` to this file, so the form's address does not change.

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    http_response_code(405);
    echo '{"ok":false}';
    exit;
}

try {
    require dirname(__DIR__, 2) . '/mpbp-api/bootstrap.php';
    [$status, $body] = mpbp_handler()->handle($_SERVER, $_POST, $_FILES);
} catch (Throwable $error) {
    // The kind of error only: a message may quote what was posted or a password.
    error_log('enquiry: unexpected error: ' . $error::class);
    $status = 500;
    $body = ['ok' => false];
}

http_response_code($status);
echo json_encode($body, JSON_THROW_ON_ERROR);
