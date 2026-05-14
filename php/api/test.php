<?php
header('Content-Type: application/json');

$basePath = '/home/ymjovhsr/jaycloud.jaytechsoln.in';
$usersPath = $basePath . '/users/';
$uploadsPath = $basePath . '/uploads/';

echo json_encode([
    'status' => 'ok',
    'users_path' => $usersPath,
    'users_exists' => is_dir($usersPath),
    'users_writable' => is_writable($usersPath),
    'uploads_path' => $uploadsPath,
    'uploads_exists' => is_dir($uploadsPath),
    'uploads_writable' => is_writable($uploadsPath),
    'users_file' => $usersPath . 'users.json',
    'users_file_exists' => file_exists($usersPath . 'users.json')
]);
