<?php
header('Content-Type: application/json');

$basePath = '/home/ymjovhsr/jaycloud.jaytechsoln.in';
$usersPath = $basePath . '/users/';
$uploadsPath = $basePath . '/uploads/';

$authHeader = $_SERVER['HTTP_AUTHORIZATION'] ?? (isset($_SERVER['HTTP_AUTHORIZATION']) ? $_SERVER['HTTP_AUTHORIZATION'] : '');

if (empty($authHeader)) {
    $headers = getallheaders();
    $authHeader = $headers['Authorization'] ?? '';
}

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

$usersFile = $usersPath . 'users.json';
$users = json_decode(file_get_contents($usersFile), true) ?? [];

$user = null;
foreach ($users as $u) {
    if ($u['id'] === $payload['userId']) {
        $user = $u;
        break;
    }
}

if (!$user) {
    http_response_code(404);
    echo json_encode(['error' => 'User not found']);
    exit;
}

// Calculate storage used
$userDir = $uploadsPath . $user['id'];
$storageUsed = 0;
if (is_dir($userDir)) {
    $files = new RecursiveIteratorIterator(
        new RecursiveDirectoryIterator($userDir, RecursiveDirectoryIterator::SKIP_DOTS)
    );
    foreach ($files as $file) {
        if ($file->isFile()) {
            $storageUsed += $file->getSize();
        }
    }
}

// Return user with storage info
echo json_encode(['user' => [
    'id' => $user['id'],
    'email' => $user['email'],
    'name' => $user['name'],
    'role' => $user['role'],
    'storage_limit' => $user['storage_limit'],
    'storage_used' => $storageUsed,
    'tier' => $user['tier']
]]);