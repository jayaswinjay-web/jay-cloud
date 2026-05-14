<?php
header('Content-Type: application/json');

$input = json_decode(file_get_contents('php://input'), true);
$email = trim($input['email'] ?? '');
$password = $input['password'] ?? '';
$name = trim($input['name'] ?? '');

if (empty($email) || empty($password) || empty($name)) {
    http_response_code(400);
    echo json_encode(['error' => 'All fields required']);
    exit;
}

$basePath = '/home/ymjovhsr/jaycloud.jaytechsoln.in';
$usersPath = $basePath . '/users/';

// Create users folder if not exists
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

// Save users
file_put_contents($usersFile, json_encode($users));

// Create user upload folder
$userDir = $basePath . '/uploads/' . $userId;
if (!is_dir($userDir)) {
    mkdir($userDir, 0755, true);
}

// Create token (simple)
$token = base64_encode(json_encode([
    'userId' => $userId,
    'email' => $email,
    'role' => 'user'
]));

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
