<?php
declare(strict_types=1);

const BODY_LIMIT = 24576;
const WINDOW_SECONDS = 600;

function respond(int $status, array $data): never
{
    http_response_code($status);
    header('Content-Type: application/json');
    header('Cache-Control: no-store');
    echo json_encode($data, JSON_THROW_ON_ERROR);
    exit;
}

function textField(mixed $value, int $limit): ?string
{
    if (!is_string($value)) {
        return null;
    }
    $trimmed = preg_replace('/^\s+|\s+$/u', '', $value);
    return $trimmed !== null && preg_match_all('/./us', $trimmed) <= $limit ? $trimmed : null;
}

function checkRateLimit(string $directory): bool
{
    $file = fopen(sys_get_temp_dir() . '/savtech-rate-' . hash('sha256', $directory), 'c+');
    if (!$file || !flock($file, LOCK_EX)) {
        throw new RuntimeException('Cannot lock inquiry limiter');
    }
    try {
        $now = time();
        $data = stream_get_contents($file);
        $counts = $data ? json_decode($data, true, flags: JSON_THROW_ON_ERROR) : [];
        $counts = array_filter($counts, static fn(array $item) => $item['until'] > $now);
        $client = hash('sha256', $_SERVER['HTTP_X_SAVTECH_CLIENT'] ?? $_SERVER['REMOTE_ADDR'] ?? 'unknown');
        $allowed = true;
        foreach (['global' => 100, $client => 5] as $key => $limit) {
            $counts[$key] ??= ['until' => $now + WINDOW_SECONDS, 'count' => 0];
            if ($counts[$key]['count'] >= $limit) {
                $allowed = false;
                break;
            }
            ++$counts[$key]['count'];
        }
        $encoded = json_encode($counts, JSON_THROW_ON_ERROR);
        rewind($file);
        if (fwrite($file, $encoded) !== strlen($encoded) || !ftruncate($file, strlen($encoded)) || !fflush($file)) {
            throw new RuntimeException('Cannot save inquiry limiter');
        }
        return $allowed;
    } finally {
        fclose($file);
    }
}

function saveInquiry(string $directory, array $record): void
{
    $temporary = tempnam($directory, '.pending-');
    if ($temporary === false) {
        throw new RuntimeException('Cannot create private record');
    }
    try {
        $contents = json_encode($record, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        $name = sprintf('%.0f', microtime(true) * 1000) . '-' . bin2hex(random_bytes(16)) . '.json';
        if (realpath(dirname($temporary)) !== $directory ||
            file_put_contents($temporary, $contents) !== strlen($contents) ||
            !rename($temporary, $directory . DIRECTORY_SEPARATOR . $name)) {
            throw new RuntimeException('Cannot save private record');
        }
    } finally {
        if (is_file($temporary)) {
            unlink($temporary);
        }
    }
}

try {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        header('Allow: POST');
        respond(405, ['error' => 'Use POST.']);
    }
    if (!preg_match('~^application/json(?:\s*;|$)~i', $_SERVER['CONTENT_TYPE'] ?? '')) {
        respond(415, ['error' => 'Send JSON.']);
    }
    if ((int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > BODY_LIMIT) {
        respond(413, ['error' => 'Request is too large.']);
    }
    $body = file_get_contents('php://input', length: BODY_LIMIT + 1);
    if ($body === false || strlen($body) > BODY_LIMIT) {
        respond(413, ['error' => 'Request is too large.']);
    }
    $input = json_decode($body);
    if (!$input instanceof stdClass) {
        respond(400, ['error' => 'Invalid JSON object.']);
    }
    $name = textField($input->name ?? null, 120);
    $email = textField($input->email ?? null, 254);
    $brief = textField($input->brief ?? null, 4000);
    if ($name === null || $name === '' || $brief === null || $brief === '' ||
        $email === null || !preg_match('/^[^\s@]+@[^\s@]+\.[^\s@]+$/uD', $email)) {
        respond(400, ['error' => 'Enter your name, a valid email, and a project brief.']);
    }
    $record = ['name' => $name, 'email' => $email, 'brief' => $brief];
    if (property_exists($input, 'reference')) {
        $reference = textField($input->reference, 120);
        if ($reference === null) {
            respond(400, ['error' => 'Invalid project reference or services.']);
        }
        if ($reference !== '') {
            $record['reference'] = $reference;
        }
    }
    if (property_exists($input, 'services')) {
        $options = json_decode(file_get_contents(dirname(__DIR__, 2) . '/lib/inquiry-services.json'), true, flags: JSON_THROW_ON_ERROR);
        if (!is_array($input->services) || count($input->services) > count($options)) {
            respond(400, ['error' => 'Invalid project reference or services.']);
        }
        $selected = [];
        foreach ($input->services as $service) {
            if (!in_array($service, $options, true) || in_array($service, $selected, true)) {
                respond(400, ['error' => 'Invalid project reference or services.']);
            }
            $selected[] = $service;
        }
        $record['services'] = $selected;
    }
    umask(0077);
    $directory = getenv('SAVTECH_INQUIRY_DIR') ?: dirname(__DIR__, 2) . '/private/inquiries';
    if (!is_dir($directory) && !mkdir($directory, 0700, true) && !is_dir($directory)) {
        throw new RuntimeException('Cannot open private storage');
    }
    $directory = realpath($directory);
    foreach ([__DIR__, dirname(__DIR__, 2) . '/public'] as $root) {
        $public = realpath($root);
        if (!$directory || ($public && str_starts_with($directory . DIRECTORY_SEPARATOR, $public . DIRECTORY_SEPARATOR))) {
            throw new RuntimeException('Private storage configuration is invalid');
        }
    }
    if (!checkRateLimit($directory)) {
        respond(429, ['error' => 'Please try again later.']);
    }
    $record['receivedAt'] = (new DateTimeImmutable('now', new DateTimeZone('UTC')))->format('Y-m-d\TH:i:s.v\Z');
    saveInquiry($directory, $record);
    respond(201, ['ok' => true]);
} catch (Throwable $failure) {
    error_log('Savtech inquiry backend could not complete the request.');
    respond(500, ['error' => 'Server error.']);
}
