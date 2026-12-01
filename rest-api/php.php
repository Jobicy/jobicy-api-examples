<?php
declare(strict_types=1);

$id = $argv[1] ?? null;
if ($id !== null && (!preg_match('/^[1-9][0-9]{0,15}$/D', $id) || (float) $id > 9007199254740991)) {
    fwrite(STDERR, "Pass a positive safe integer job ID without leading zeros.\n");
    exit(2);
}
$query = $id === null
    ? ['count' => 5, 'tag' => 'python', 'level' => 'senior', 'type' => 'full-time', 'order' => 'match']
    : ['jobId' => $id];
$url = 'https://jobicy.com/api/jobs?' . http_build_query($query, '', '&', PHP_QUERY_RFC3986);
$context = stream_context_create(['http' => [
    'method' => 'GET', 'timeout' => 30, 'ignore_errors' => true,
    'follow_location' => 0,
    'header' => "Accept: application/json\r\nUser-Agent: Jobicy-Integration-Example/php\r\n",
]]);
$body = @file_get_contents($url, false, $context);
if ($body === false) {
    fwrite(STDERR, "Jobicy request failed. Check HTTPS stream support and network access.\n");
    exit(1);
}
$status = 0;
foreach ($http_response_header ?? [] as $header) {
    if (preg_match('/^HTTP\/\S+\s+(\d{3})/', $header, $matches)) $status = (int) $matches[1];
}
try {
    $payload = json_decode($body, true, 512, JSON_THROW_ON_ERROR);
    if ($status !== 200) {
        $message = $id !== null && $status === 410 ? 'This vacancy is closed.'
            : ($id !== null && $status === 404 ? 'This vacancy is unknown or unavailable; closure is not confirmed.'
            : "Jobicy returned HTTP $status.");
        fwrite(STDERR, $message . "\n");
        echo json_encode($payload, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR), "\n";
        exit(1);
    }
    if (!is_array($payload) || !isset($payload['jobs']) || !is_array($payload['jobs'])) {
        throw new RuntimeException('Jobicy returned an invalid jobs response.');
    }
    echo json_encode($payload, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR), "\n";
} catch (Throwable $error) {
    fwrite(STDERR, $error->getMessage() . "\n");
    exit(1);
}
