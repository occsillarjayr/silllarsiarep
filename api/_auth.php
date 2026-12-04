
<?php

// LOGIN ENDPOINT: Verifies the password, creates a PHP session, and returns the signed-in user role.



header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit;
}

session_start();

header("Content-Type: application/json");

require_once "db.php";

$data = json_decode(file_get_contents("php://input"), true);

$username = $data["username"] ?? "";
$password = $data["password"] ?? "";

if ($username === "" || $password === "") {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Username and password are required."
    ]);

    exit;
}

$sql = "SELECT user_id, username, password, role
        FROM users
        WHERE username = :username
        LIMIT 1";

$stmt = $pdo->prepare($sql);

$stmt->execute([
    "username" => $username
]);

$user = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$user || !password_verify($password, $user["password"])) {
    http_response_code(401);

    echo json_encode([
        "success" => false,
        "message" => "Invalid username or password."
    ]);

    exit;
}

session_regenerate_id(true);

$_SESSION["user_id"] = $user["user_id"];
$_SESSION["username"] = $user["username"];
$_SESSION["role"] = $user["role"];

unset($user["password"]);

echo json_encode([
    "success" => true,
    "message" => "Login successful!",
    "user" => $user
]);

?>
