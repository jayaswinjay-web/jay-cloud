<?php
header('Content-Type: application/json');

$method = $_SERVER['REQUEST_METHOD'];
$basePath = '/home/ymjovhsr/jaycloud.jaytechsoln.in';
$uploadsPath = $basePath . '/uploads/';
$usersPath = $basePath . '/users/';

$authHeader = getallheaders()['Authorization'] ?? '';
if (!preg_match('/Bearer\s+(.*)$/i', $authHeader, $matches)) {
    http_response_code(401);
    echo json_encode(['error' => 'Authentication required']);
    exit;
}

$token = $matches[1];
$tokenParts = explode('.', $token);
if (count($tokenParts) !== 3) {
    http_response_code(401);
    echo json_encode(['error' => 'Invalid token']);
    exit;
}

$payload = json_decode(base64_decode($tokenParts[1]), true);
if (!$payload || !isset($payload['userId'])) {
    http_response_code(401);
    echo json_encode(['error' => 'Invalid token']);
    exit;
}

$userId = $payload['userId'];
$userDir = $uploadsPath . $userId;

if (!is_dir($userDir)) {
    mkdir($userDir, 0755, true);
}

if ($method === 'GET') {
    $files = [];
    $folders = [];
    
    $items = scandir($userDir);
    foreach ($items as $item) {
        if ($item === '.' || $item === '..') continue;
        
        $itemPath = $userDir . '/' . $item;
        if (is_dir($itemPath)) {
            $folders[] = [
                'name' => $item,
                'type' => 'folder'
            ];
        } else {
            $files[] = [
                'name' => $item,
                'size' => filesize($itemPath),
                'type' => 'file'
            ];
        }
    }
    
    echo json_encode(['files' => $files, 'folders' => $folders]);
    
} elseif ($method === 'POST') {
    if (!isset($_FILES['file'])) {
        http_response_code(400);
        echo json_encode(['error' => 'No file uploaded']);
        exit;
    }
    
    $file = $_FILES['file'];
    
    if ($file['error'] !== UPLOAD_ERR_OK) {
        http_response_code(400);
        echo json_encode(['error' => 'Upload failed']);
        exit;
    }
    
    $filename = uniqid() . '_' . basename($file['name']);
    $filename = preg_replace('/[^a-zA-Z0-9._-]/', '_', $filename);
    $fullPath = $userDir . '/' . $filename;
    
    if (move_uploaded_file($file['tmp_name'], $fullPath)) {
        echo json_encode([
            'file' => [
                'name' => $filename,
                'original_name' => $file['name'],
                'size' => $file['size'],
                'path' => $userId . '/' . $filename
            ],
            'message' => 'File uploaded!'
        ]);
    } else {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to save file']);
    }
}
