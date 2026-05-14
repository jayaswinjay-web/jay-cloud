<?php
header('Content-Type: application/json');

$method = $_SERVER['REQUEST_METHOD'];
$basePath = '/home/ymjovhsr/jaycloud.jaytechsoln.in';
$uploadsPath = $basePath . '/uploads/';
$usersPath = $basePath . '/users/';
$usersFile = $usersPath . 'users.json';

if ($method === 'GET') {
    echo json_encode(['status' => 'ok', 'storage' => 'file-based']);
    exit;
}

if ($method === 'POST') {
    $action = $_GET['action'] ?? '';
    
    if ($action === 'register') {
        $input = json_decode(file_get_contents('php://input'), true);
        $email = trim($input['email'] ?? '');
        $password = $input['password'] ?? '';
        $name = trim($input['name'] ?? '');
        
        if (empty($email) || empty($password) || empty($name)) {
            http_response_code(400);
            echo json_encode(['error' => 'All fields required']);
            exit;
        }
        
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            http_response_code(400);
            echo json_encode(['error' => 'Valid email required']);
            exit;
        }
        
        if (strlen($password) < 6) {
            http_response_code(400);
            echo json_encode(['error' => 'Password must be at least 6 characters']);
            exit;
        }
        
        if (!file_exists($usersFile)) {
            file_put_contents($usersFile, '[]');
        }
        
        $users = json_decode(file_get_contents($usersFile), true) ?? [];
        
        foreach ($users as $u) {
            if ($u['email'] === $email) {
                http_response_code(400);
                echo json_encode(['error' => 'Email already registered']);
                exit;
            }
        }
        
        $userId = sprintf('%04x%04x-%04x-%04x-%04x-%04x%04x%04x',
            mt_rand(0, 0xffff), mt_rand(0, 0xffff),
            mt_rand(0, 0xffff),
            mt_rand(0, 0x0fff) | 0x4000,
            mt_rand(0, 0x3fff) | 0x8000,
            mt_rand(0, 0xffff), mt_rand(0, 0xffff), mt_rand(0, 0xffff)
        );
        
        $users[] = [
            'id' => $userId,
            'email' => $email,
            'password_hash' => password_hash($password, PASSWORD_DEFAULT),
            'name' => $name,
            'role' => 'user',
            'storage_limit' => 16106127360,
            'tier' => 'free',
            'created_at' => date('Y-m-d H:i:s')
        ];
        
        file_put_contents($usersFile, json_encode($users));
        
        $userDir = $uploadsPath . $userId;
        if (!is_dir($userDir)) mkdir($userDir, 0755, true);
        
        $accessToken = createToken($userId, $email, 'user');
        $refreshToken = createToken($userId, $email, 'refresh');
        
        echo json_encode([
            'user' => [
                'id' => $userId,
                'email' => $email,
                'name' => $name,
                'role' => 'user',
                'storage_limit' => 16106127360,
                'tier' => 'free'
            ],
            'accessToken' => $accessToken,
            'refreshToken' => $refreshToken
        ]);
        
    } elseif ($action === 'login') {
        $input = json_decode(file_get_contents('php://input'), true);
        $email = trim($input['email'] ?? '');
        $password = $input['password'] ?? '';
        
        if (empty($email) || empty($password)) {
            http_response_code(400);
            echo json_encode(['error' => 'Email and password required']);
            exit;
        }
        
        if (!file_exists($usersFile)) {
            http_response_code(401);
            echo json_encode(['error' => 'No users found. Please register.']);
            exit;
        }
        
        $users = json_decode(file_get_contents($usersFile), true) ?? [];
        
        $foundUser = null;
        foreach ($users as $u) {
            if ($u['email'] === $email) {
                $foundUser = $u;
                break;
            }
        }
        
        if (!$foundUser) {
            http_response_code(401);
            echo json_encode(['error' => 'User not found. Please register.']);
            exit;
        }
        
        if (!password_verify($password, $foundUser['password_hash'])) {
            http_response_code(401);
            echo json_encode(['error' => 'Wrong password']);
            exit;
        }
        
        $accessToken = createToken($foundUser['id'], $foundUser['email'], $foundUser['role']);
        $refreshToken = createToken($foundUser['id'], $foundUser['email'], 'refresh');
        
        echo json_encode([
            'user' => [
                'id' => $foundUser['id'],
                'email' => $foundUser['email'],
                'name' => $foundUser['name'],
                'role' => $foundUser['role'],
                'storage_limit' => $foundUser['storage_limit'],
                'tier' => $foundUser['tier']
            ],
            'accessToken' => $accessToken,
            'refreshToken' => $refreshToken
        ]);
    }
}

function createToken($userId, $email, $role) {
    $header = base64_encode(json_encode(['typ' => 'JWT', 'alg' => 'HS256']));
    $payload = base64_encode(json_encode([
        'userId' => $userId, 
        'email' => $email, 
        'role' => $role,
        'exp' => time() + 86400
    ]));
    $signature = base64_encode(hash_hmac('sha256', "$header.$payload", 'secret'));
    return "$header.$payload.$signature";
}