<?php

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

function requireLogin(): void
{
    if (!isset($_SESSION["user_id"])) {
        http_response_code(401);

        echo json_encode([
            "success" => false,
            "message" => "Please log in first."
        ]);

        exit;
    }
}

function requireSecretary(): void
{
    requireLogin();

    if ($_SESSION["role"] !== "secretary") {
        http_response_code(403);

        echo json_encode([
            "success" => false,
            "message" => "Access denied. Secretary only."
        ]);

        exit;
    }
}

?>