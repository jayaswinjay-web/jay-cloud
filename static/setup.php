<?php
header('Content-Type: application/json');

$basePath = '/home/ymjovhsr/jaycloud.jaytechsoln.in';
$usersPath = $basePath . '/users/';
$usersFile = $usersPath . 'users.json';

// Test 1: Create directory
if (!is_dir($usersPath)) {
    $result = mkdir($usersPath, 0755, true);
    echo json_encode(['step1_create_dir' => $result, 'path' => $usersPath]);
} else {
    echo json_encode(['step1_create_dir' => 'already_exists']);
}

// Test 2: Create file
if (!file_exists($usersFile)) {
    $result = file_put_contents($usersFile, '[]');
    echo json_encode(['step2_create_file' => $result, 'file' => $usersFile]);
} else {
    echo json_encode(['step2_create_file' => 'already_exists']);
}

// Test 3: Write test data
$testData = [['id' => 'test', 'email' => 'test@test.com']];
$result = file_put_contents($usersFile, json_encode($testData));
echo json_encode(['step3_write_data' => $result, 'content' => file_get_contents($usersFile)]);

// Test 4: Verify
echo json_encode([
    'final_check' => [
        'file_exists' => file_exists($usersFile),
        'file_size' => filesize($usersFile),
        'file_content' => file_get_contents($usersFile)
    ]
]);
