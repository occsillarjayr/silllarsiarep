<?php

// ATTENDEES API: Lets secretaries add, list, and remove meeting participants.


header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit;
}

require_once "db.php";
require_once "_auth_check.php";

requireSecretary();

if ($_SERVER["REQUEST_METHOD"] === "GET") {

    $meeting_id = $_GET["meeting_id"] ?? "";

    if ($meeting_id === "") {
        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" => "Meeting ID is required."
        ]);

        exit;
    }

    $sql = "SELECT
                attendees.attendee_id,
                attendees.meeting_id,
                attendees.user_id,
                users.username,
                users.role
            FROM attendees
            INNER JOIN users
            ON attendees.user_id = users.user_id
            WHERE attendees.meeting_id = :meeting_id";

    $stmt = $pdo->prepare($sql);

    $stmt->execute([
        "meeting_id" => $meeting_id
    ]);

    $attendees = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        "success" => true,
        "attendees" => $attendees
    ]);

    exit;
}

if ($_SERVER["REQUEST_METHOD"] === "POST") {

    $data = json_decode(file_get_contents("php://input"), true);

    $meeting_id = filter_var(
        $data["meeting_id"] ?? "",
        FILTER_VALIDATE_INT,
        ["options" => ["min_range" => 1]]
    );

    $user_id = filter_var(
        $data["user_id"] ?? "",
        FILTER_VALIDATE_INT,
        ["options" => ["min_range" => 1]]
    );

    if ($meeting_id === false || $user_id === false) {
        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" => "Valid meeting ID and user ID are required."
        ]);

        exit;
    }

    $checkMeeting = $pdo->prepare(
        "SELECT meeting_id FROM meetings WHERE meeting_id = :meeting_id"
    );

    $checkMeeting->execute([
        "meeting_id" => $meeting_id
    ]);

    if (!$checkMeeting->fetch()) {
        http_response_code(404);

        echo json_encode([
            "success" => false,
            "message" => "Meeting not found."
        ]);

        exit;
    }

    $checkUser = $pdo->prepare(
        "SELECT user_id FROM users WHERE user_id = :user_id"
    );

    $checkUser->execute([
        "user_id" => $user_id
    ]);

    if (!$checkUser->fetch()) {
        http_response_code(404);

        echo json_encode([
            "success" => false,
            "message" => "User not found."
        ]);

        exit;
    }

    $checkAttendee = $pdo->prepare(
        "SELECT attendee_id FROM attendees
         WHERE meeting_id = :meeting_id
         AND user_id = :user_id"
    );

    $checkAttendee->execute([
        "meeting_id" => $meeting_id,
        "user_id" => $user_id
    ]);

    if ($checkAttendee->fetch()) {
        http_response_code(409);

        echo json_encode([
            "success" => false,
            "message" => "User is already an attendee of this meeting."
        ]);

        exit;
    }

    $sql = "INSERT INTO attendees (meeting_id, user_id)
            VALUES (:meeting_id, :user_id)";

    $stmt = $pdo->prepare($sql);

    $stmt->execute([
        "meeting_id" => $meeting_id,
        "user_id" => $user_id
    ]);

    echo json_encode([
        "success" => true,
        "message" => "Attendee added successfully!",
        "attendee_id" => $pdo->lastInsertId()
    ]);

    exit;
}

if ($_SERVER["REQUEST_METHOD"] === "DELETE") {

    $data = json_decode(file_get_contents("php://input"), true);

    $attendee_id = filter_var(
        $data["attendee_id"] ?? "",
        FILTER_VALIDATE_INT,
        ["options" => ["min_range" => 1]]
    );

    if ($attendee_id === false) {
        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" => "Valid attendee ID is required."
        ]);

        exit;
    }

    $check = $pdo->prepare(
        "SELECT attendee_id FROM attendees
         WHERE attendee_id = :attendee_id"
    );

    $check->execute([
        "attendee_id" => $attendee_id
    ]);

    if (!$check->fetch()) {
        http_response_code(404);

        echo json_encode([
            "success" => false,
            "message" => "Attendee not found."
        ]);

        exit;
    }

    $sql = "DELETE FROM attendees
            WHERE attendee_id = :attendee_id";

    $stmt = $pdo->prepare($sql);

    $stmt->execute([
        "attendee_id" => $attendee_id
    ]);

    echo json_encode([
        "success" => true,
        "message" => "Attendee removed successfully!"
    ]);

    exit;
}
?>