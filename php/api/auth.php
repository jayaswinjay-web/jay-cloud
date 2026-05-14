<?php
header('Content-Type: application/json');

$method = $_SERVER['REQUEST_METHOD'];
$path = $_SERVER['REQUEST_URI'];
$basePath = '/home/ymjovhsr/jaycloud.jaytechsoln.in';
$usersPath = $basePath . '/users/';

if ($method === 'POST') {
    $action = $_GET['action'] ?? '';
    
    if ($action === 'register') {
        // Simple registration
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
        
        // Create users folder
        if (!is_dir($usersPath)) {
            mkdir($usersPath, 0755, true);
        }
        
        // Load users
        $usersFile = $usersPath . 'users.json';
        $users = [];
        if (file_exists($usersFile)) {
            $users = json_decode(file_get_contents($usersFile), true) ?? [];
        }
        
        // Check if email exists
        foreach ($users as $u) {
            if ($u['email'] === $email) {
                http_response_code(400);
                echo json_encode(['error' => 'Email already registered']);
                exit;
            }
        }
        
        // Create user
        $userId = sprintf('%04x%04x-%04x-%04x-%04x-%04x%04x%04x',
            mt_rand(0, 0xffff), mt_rand(0, 0xffff),
            mt_rand(0, 0xffff),
            mt_rand(0, 0x0fff) | 0x4000,
            mt_rand(0, 0x3fff) | 0x8000,
            mt_rand(0, 0xffff), mt_rand(0, 0xffff), mt_rand(0, 0xffff)
        );
        
        $newUser = [
            'id' => $userId,
            'email' => $email,
            'password_hash' => password_hash($password, PASSWORD_BCRYPT),
            'name' => $name,
            'role' => 'user',
            'storage_limit' => 16106127360,
            'tier' => 'free',
            'created_at' => date('Y-m-d H:i:s')
        ];
        
        $users[] = $newUser;
        file_put_contents($usersFile, json_encode($users));
        
        // Create user upload folder
        $userDir = $basePath . '/uploads/' . $userId;
        if (!is_dir($userDir)) {
            mkdir($userDir, 0755, true);
        }
        
        // Create token
        $header = base64_encode(json_encode(['typ' => 'JWT', 'alg' => 'HS256']));
        $payload = base64_encode(json_encode([
            'userId' => $userId,
            'email' => $email,
            'role' => 'user'
        ]));
        $signature = base64_encode(hash_hmac('sha256', "$header.$payload", 'secret'));
        $token = "$header.$payload.$signature";
        
        echo json_encode([
            'user' => [
                'id' => $userId,
                'email' => $email,
                'name' => $name,
                'role' => 'user',
                'storage_limit' => 16106127360,
                'tier' => 'free'
            ],
            'token' => $token
        ]);
        
    } elseif ($action === 'login') {
        $input = json_decode(file_get_contents('php://input'), true);
        $email = trim($input['email'] ?? '');
        $password = $input['password'] ?? '';
        
        $usersFile = $usersPath . 'users.json';
        $users = [];
        if (file_exists($usersFile)) {
            $users = json_decode(file_get_contents($usersFile), true) ?? [];
        }
        
        $foundUser = null;
        foreach ($users as $u) {
            if ($u['email'] === $email) {
                $foundUser = $u;
                break;
            }
        }
        
        if (!$foundUser || !password_verify($password, $foundUser['password_hash'])) {
            http_response_code(401);
            echo json_encode(['error' => 'Invalid credentials']);
            exit;
        }
        
        $header = base64_encode(json_encode(['typ' => 'JWT', 'alg' => 'HS256']));
        $payload = base64_encode(json_encode([
            'userId' => $foundUser['id'],
            'email' => $foundUser['email'],
            'role' => $foundUser['role']
        ]));
        $signature = base64_encode(hash_hmac('sha256', "$header.$payload", 'secret'));
        $token = "$header.$payload.$signature";
        
        echo json_encode([
            'user' => [
                'id' => $foundUser['id'],
                'email' => $foundUser['email'],
                'name' => $foundUser['name'],
                'role' => $foundUser['role'],
                'storage_limit' => $foundUser['storage_limit'],
                'tier' => $foundUser['tier']
            ],
            'token' => $token
        ]);
    }
}
