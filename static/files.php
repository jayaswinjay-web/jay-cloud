<?php
header('Content-Type: application/json');

$basePath = '/home/ymjovhsr/jaycloud.jaytechsoln.in';
$uploadsPath = $basePath . '/uploads/';
$usersPath = $basePath . '/users/';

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

$userId = $payload['userId'];
$userDir = $uploadsPath . $userId;

if (!is_dir($userDir)) {
    mkdir($userDir, 0755, true);
}

$method = $_SERVER['REQUEST_METHOD'];

// GET files - return proper structure
if ($method === 'GET') {
    $files = [];
    $folders = [];
    
    if (is_dir($userDir)) {
        $items = scandir($userDir);
        foreach ($items as $item) {
            if ($item === '.' || $item === '..') continue;
            
            $itemPath = $userDir . '/' . $item;
            if (is_dir($itemPath)) {
                $folders[] = [
                    'id' => $item,
                    'name' => $item,
                    'type' => 'folder',
                    'created_at' => date('Y-m-d H:i:s', filectime($itemPath))
                ];
            } else {
                $files[] = [
                    'id' => $item,
                    'name' => $item,
                    'original_name' => $item,
                    'size' => filesize($itemPath),
                    'path' => $userId . '/' . $item,
                    'mime_type' => 'application/octet-stream',
                    'created_at' => date('Y-m-d H:i:s', filectime($itemPath))
                ];
            }
        }
    }
    
    // Always return proper structure
    echo json_encode([
        'files' => $files,
        'folders' => $folders,
        'totalSize' => array_sum(array_column($files, 'size')),
        'count' => count($files)
    ]);
    exit;
}

// POST - upload file
if ($method === 'POST') {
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
                'id' => $filename,
                'name' => $filename,
                'original_name' => $file['name'],
                'size' => $file['size'],
                'path' => $userId . '/' . $filename,
                'mime_type' => $file['type'],
                'created_at' => date('Y-m-d H:i:s')
            ],
            'message' => 'File uploaded successfully'
        ]);
    } else {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to save file']);
    }
    exit;
}

// DELETE
if ($method === 'DELETE') {
    $path = $_SERVER['REQUEST_URI'];
    preg_match('/\/files\/([^\/]+)/', $path, $matches);
    $filename = $matches[1] ?? '';
    
    if (empty($filename)) {
        http_response_code(400);
        echo json_encode(['error' => 'Filename required']);
        exit;
    }
    
    $filePath = $userDir . '/' . rawurldecode($filename);
    
    if (!file_exists($filePath)) {
        http_response_code(404);
        echo json_encode(['error' => 'File not found']);
        exit;
    }
    
    if (unlink($filePath)) {
        echo json_encode(['message' => 'File deleted successfully']);
    } else {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to delete file']);
    }
    exit;
}