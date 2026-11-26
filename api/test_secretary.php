<?php

header("Content-Type: application/json");

require_once "_auth_check.php";

requireSecretary();

echo json_encode([
    "success" => true,
    "message" => "Secretary access granted!"
]);

?>