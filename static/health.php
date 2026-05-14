<?php
header('Content-Type: application/json');

$basePath = '/home/ymjovhsr/jaycloud.jaytechsoln.in';
$uploadsPath = $basePath . '/uploads/';
$usersPath = $basePath . '/users/';

echo json_encode([
    'status' => 'ok',
    'timestamp' => date('c'),
    'storage' => 'file-based'
]);
