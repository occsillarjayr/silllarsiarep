<?php

header("Content-Type: application/json");

require_once "_auth_check.php";

requireLogin();

echo json_encode([
    "success" => true,
    "message" => "Authentication successful!"
]);

?>