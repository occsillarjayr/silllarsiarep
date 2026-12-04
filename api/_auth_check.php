<?php

// ACCESS CONTROL: Reusable checks that protect private API data and secretary-only actions.


if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

// LOGIN CHECK: Every protected API must call this before reading private records.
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

// SECRETARY CHECK: Blocks member accounts from every create, edit, and delete API.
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