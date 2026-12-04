<?php

// MEETINGS API: Provides meeting CRUD while restricting write operations to secretaries.


header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit;
}

require_once "db.php";
require_once "_auth_check.php";

requireLogin();

if ($_SERVER["REQUEST_METHOD"] === "GET") {

    if ($_SESSION["role"] === "secretary") {

        $sql = "SELECT * FROM meetings ORDER BY meeting_date DESC";

        $stmt = $pdo->prepare($sql);
        $stmt->execute();

    } else {

        // MEMBERS: Show the meeting schedule list as read-only.
        // The attendance flag identifies meetings this member attended.
        $sql = "SELECT meetings.*,
                    CASE WHEN attendees.attendee_id IS NULL THEN 0 ELSE 1 END AS attended
                FROM meetings
                LEFT JOIN attendees
                    ON meetings.meeting_id = attendees.meeting_id
                    AND attendees.user_id = :user_id
                ORDER BY meetings.meeting_date DESC";

        $stmt = $pdo->prepare($sql);
        $stmt->execute([
            "user_id" => $_SESSION["user_id"]
        ]);

    }

    $meetings = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        "success" => true,
        "meetings" => $meetings
    ]);

    exit;
}

if ($_SERVER["REQUEST_METHOD"] === "POST") {

    requireSecretary();

    $data = json_decode(file_get_contents("php://input"), true);

    $title = trim($data["title"] ?? "");
    $meeting_date = $data["meeting_date"] ?? "";
    $location = trim($data["location"] ?? "");
    $minutes = $data["minutes"] ?? "";

    if ($title === "" || $meeting_date === "" || $location === "") {

        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" => "Title, meeting date, and location are required."
        ]);

        exit;
    }

    $sql = "INSERT INTO meetings (title, meeting_date, location, minutes)
            VALUES (:title, :meeting_date, :location, :minutes)";

    $stmt = $pdo->prepare($sql);

    $stmt->execute([
        "title" => $title,
        "meeting_date" => $meeting_date,
        "location" => $location,
        "minutes" => $minutes
    ]);

    echo json_encode([
        "success" => true,
        "message" => "Meeting created successfully!",
        "meeting_id" => $pdo->lastInsertId()
    ]);

    exit;
}

if ($_SERVER["REQUEST_METHOD"] === "PUT") {

    requireSecretary();

    $data = json_decode(file_get_contents("php://input"), true);

    $meeting_id = $data["meeting_id"] ?? "";
    $title = trim($data["title"] ?? "");
    $meeting_date = $data["meeting_date"] ?? "";
    $location = trim($data["location"] ?? "");
    $minutes = $data["minutes"] ?? "";

    if (
        $meeting_id === "" ||
        $title === "" ||
        $meeting_date === "" ||
        $location === ""
    ) {
        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" => "Meeting ID, title, meeting date, and location are required."
        ]);

        exit;
    }

    $sql = "UPDATE meetings
            SET title = :title,
                meeting_date = :meeting_date,
                location = :location,
                minutes = :minutes
            WHERE meeting_id = :meeting_id";

    $stmt = $pdo->prepare($sql);

    $stmt->execute([
        "title" => $title,
        "meeting_date" => $meeting_date,
        "location" => $location,
        "minutes" => $minutes,
        "meeting_id" => $meeting_id
    ]);

    if ($stmt->rowCount() === 0) {
        $check = $pdo->prepare(
            "SELECT meeting_id FROM meetings WHERE meeting_id = :meeting_id"
        );

        $check->execute([
            "meeting_id" => $meeting_id
        ]);

        if (!$check->fetch()) {
            http_response_code(404);

            echo json_encode([
                "success" => false,
                "message" => "Meeting not found."
            ]);

            exit;
        }
    }

    echo json_encode([
        "success" => true,
        "message" => "Meeting updated successfully!"
    ]);

    exit;
}

if ($_SERVER["REQUEST_METHOD"] === "DELETE") {

    requireSecretary();

    $data = json_decode(file_get_contents("php://input"), true);

    $meeting_id = $data["meeting_id"] ?? "";

    if ($meeting_id === "") {

        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" => "Meeting ID is required."
        ]);

        exit;
    }

    $sql = "DELETE FROM meetings WHERE meeting_id = :meeting_id";

    $stmt = $pdo->prepare($sql);

    $stmt->execute([
        "meeting_id" => $meeting_id
    ]);

    if ($stmt->rowCount() === 0) {

        http_response_code(404);

        echo json_encode([
            "success" => false,
            "message" => "Meeting not found."
        ]);

        exit;
    }

    echo json_encode([
        "success" => true,
        "message" => "Meeting deleted successfully!"
    ]);

    exit;
}
?>