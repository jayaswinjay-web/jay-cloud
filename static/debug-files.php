<?php
header('Content-Type: application/json');

$basePath = '/home/ymjovhsr/jaycloud.jaytechsoln.in';
$uploadsPath = $basePath . '/uploads/';

$authHeader = $_SERVER['HTTP_AUTHORIZATION'] ?? getallheaders()['Authorization'] ?? '';

if (!preg_match('/Bearer\s+(.*)$/i', $authHeader, $matches)) {
    http_response_code(401);
    echo json_encode(['error' => 'Authentication required']);
    exit;
}

$token = $matches[1];
$tokenParts = @explode('.', $token);

if (count($tokenParts) !== 3) {
    http_response_code(401);
    echo json_encode(['error' => 'Invalid token']);
    exit;
}

$payload = @json_decode(base64_decode($tokenParts[1]), true);

if (!$payload || !isset($payload['userId'])) {
    http_response_code(401);
    echo json_encode(['error' => 'Invalid token']);
    exit;
}

$userId = $payload['userId'];
$userDir = $uploadsPath . $userId;

echo json_encode([
    'userId' => $userId,
    'userDir' => $userDir,
    'dirExists' => is_dir($userDir),
    'isWritable' => is_writable($userDir),
    'items' => is_dir($userDir) ? scandir($userDir) : []
]);