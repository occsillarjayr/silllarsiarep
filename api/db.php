<?php
// DATABASE CONNECTION: Load staging config from the hosting account, or local settings on your computer.
// The $pdo variable is shared by the existing API endpoints, so their query logic stays unchanged.
$configPaths = [
    __DIR__ . '/../../config.php', // Hosting provider config (outside the public project folder).
    __DIR__ . '/config.local.php', // Local XAMPP config (never commit this file).
];

$config = null;
foreach ($configPaths as $configPath) {
    if (is_file($configPath)) {
        $config = require $configPath;
        break;
    }
}

if (!is_array($config)) {
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['success' => false, 'message' => 'Database configuration is missing.']);
    exit;
}

$host = $config['db_host'] ?? 'localhost';
$dbname = $config['db_name'] ?? '';
$username = $config['db_user'] ?? '';
$password = $config['db_pass'] ?? '';

if ($dbname === '' || $username === '') {
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['success' => false, 'message' => 'Database configuration is incomplete.']);
    exit;
}

try {
    // PDO provides prepared statements and consistent database error handling.
    $pdo = new PDO(
        "mysql:host=$host;dbname=$dbname;charset=utf8mb4",
        $username,
        $password,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        ]
    );
} catch (PDOException $e) {
    error_log('Database connection failed: ' . $e->getMessage());
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['success' => false, 'message' => 'Database connection failed.']);
    exit;
}
