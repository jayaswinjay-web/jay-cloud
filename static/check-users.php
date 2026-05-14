<?php
$basePath = '/home/ymjovhsr/jaycloud.jaytechsoln.in';
$usersFile = $basePath . '/users/users.json';

header('Content-Type: application/json');

if (!file_exists($usersFile)) {
    echo json_encode(['error' => 'No users file']);
    exit;
}

$users = json_decode(file_get_contents($usersFile), true);
echo json_encode(['user_count' => count($users), 'users' => array_map(function($u) { return ['email' => $u['email'], 'name' => $u['name']]; }, $users)]);