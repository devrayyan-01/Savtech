<?php
declare(strict_types=1);

$directory = getenv('SAVTECH_INQUIRY_DIR') ?: dirname(__DIR__, 2) . '/private/inquiries';
header('Cache-Control: no-store');
http_response_code(is_writable($directory) && is_readable(dirname(__DIR__, 2) . '/lib/inquiry-services.json') ? 204 : 503);
