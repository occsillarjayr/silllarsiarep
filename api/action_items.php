
<?php

// ACTION ITEMS API: Manages assigned tasks and calculates overdue status from due dates.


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

// GET: Display action items
if ($_SERVER["REQUEST_METHOD"] === "GET") {

    if ($_SESSION["role"] === "secretary") {

        $sql = "SELECT
                    action_items.action_id,
                    action_items.meeting_id,
                    meetings.title AS meeting_title,
                    action_items.owner_id,
                    users.username AS assigned_to,
                    action_items.task_description,
                    action_items.due_date,
                    action_items.status,
                    CASE
                        WHEN action_items.due_date < CURDATE()
                        AND action_items.status != 'completed'
                        THEN 'overdue'
                        ELSE action_items.status
                    END AS display_status
                FROM action_items
                INNER JOIN meetings
                ON action_items.meeting_id = meetings.meeting_id
                INNER JOIN users
                ON action_items.owner_id = users.user_id
                ORDER BY action_items.due_date DESC";

        $stmt = $pdo->prepare($sql);
        $stmt->execute();

    } else {

        $sql = "SELECT
                    action_items.action_id,
                    action_items.meeting_id,
                    meetings.title AS meeting_title,
                    action_items.owner_id,
                    users.username AS assigned_to,
                    action_items.task_description,
                    action_items.due_date,
                    action_items.status,
                    CASE
                        WHEN action_items.due_date < CURDATE()
                        AND action_items.status != 'completed'
                        THEN 'overdue'
                        ELSE action_items.status
                    END AS display_status
                FROM action_items
                INNER JOIN meetings
                ON action_items.meeting_id = meetings.meeting_id
                INNER JOIN users
                ON action_items.owner_id = users.user_id
                WHERE action_items.owner_id = :user_id
                ORDER BY action_items.due_date ASC";

        $stmt = $pdo->prepare($sql);

        $stmt->execute([
            "user_id" => $_SESSION["user_id"]
        ]);
    }

    $action_items = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        "success" => true,
        "action_items" => $action_items
    ]);

    exit;
}

// POST: Create a new action item
if ($_SERVER["REQUEST_METHOD"] === "POST") {

    requireSecretary();

    $data = json_decode(file_get_contents("php://input"), true);

    $meeting_id = filter_var(
        $data["meeting_id"] ?? "",
        FILTER_VALIDATE_INT,
        ["options" => ["min_range" => 1]]
    );

    $owner_id = filter_var(
        $data["owner_id"] ?? "",
        FILTER_VALIDATE_INT,
        ["options" => ["min_range" => 1]]
    );

    $task_description = trim($data["task_description"] ?? "");
    $due_date = $data["due_date"] ?? "";

    if (
        $meeting_id === false ||
        $owner_id === false ||
        $task_description === "" ||
        $due_date === ""
    ) {
        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" => "All fields are required and must be valid."
        ]);

        exit;
    }

    $date = DateTime::createFromFormat("Y-m-d", $due_date);

    if (!$date || $date->format("Y-m-d") !== $due_date) {
        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" => "Invalid due date. Use YYYY-MM-DD."
        ]);

        exit;
    }

    $checkMeeting = $pdo->prepare(
        "SELECT meeting_id FROM meetings
         WHERE meeting_id = :meeting_id"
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
        "SELECT user_id FROM users
         WHERE user_id = :owner_id"
    );

    $checkUser->execute([
        "owner_id" => $owner_id
    ]);

    if (!$checkUser->fetch()) {
        http_response_code(404);

        echo json_encode([
            "success" => false,
            "message" => "Assigned user not found."
        ]);

        exit;
    }

    $sql = "INSERT INTO action_items
            (meeting_id, owner_id, task_description, due_date)
            VALUES
            (:meeting_id, :owner_id, :task_description, :due_date)";

    $stmt = $pdo->prepare($sql);

    $stmt->execute([
        "meeting_id" => $meeting_id,
        "owner_id" => $owner_id,
        "task_description" => $task_description,
        "due_date" => $due_date
    ]);

    echo json_encode([
        "success" => true,
        "message" => "Action item created successfully!",
        "action_id" => $pdo->lastInsertId()
    ]);

    exit;
}

// PUT: Update an existing action item
if ($_SERVER["REQUEST_METHOD"] === "PUT") {

    requireSecretary();

    $data = json_decode(file_get_contents("php://input"), true);

    $action_id = filter_var(
        $data["action_id"] ?? "",
        FILTER_VALIDATE_INT,
        ["options" => ["min_range" => 1]]
    );

    $meeting_id = filter_var(
        $data["meeting_id"] ?? "",
        FILTER_VALIDATE_INT,
        ["options" => ["min_range" => 1]]
    );

    $owner_id = filter_var(
        $data["owner_id"] ?? "",
        FILTER_VALIDATE_INT,
        ["options" => ["min_range" => 1]]
    );

    $task_description = trim($data["task_description"] ?? "");
    $due_date = $data["due_date"] ?? "";
    $status = $data["status"] ?? "";

    if (
        $action_id === false ||
        $meeting_id === false ||
        $owner_id === false ||
        $task_description === "" ||
        $due_date === "" ||
        !in_array($status, ["pending", "in_progress", "completed"], true)
    ) {
        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" => "All fields are required and must be valid."
        ]);

        exit;
    }

    $date = DateTime::createFromFormat("Y-m-d", $due_date);

    if (!$date || $date->format("Y-m-d") !== $due_date) {
        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" => "Invalid due date. Use YYYY-MM-DD."
        ]);

        exit;
    }

    $checkAction = $pdo->prepare(
        "SELECT action_id FROM action_items
         WHERE action_id = :action_id"
    );

    $checkAction->execute([
        "action_id" => $action_id
    ]);

    if (!$checkAction->fetch()) {
        http_response_code(404);

        echo json_encode([
            "success" => false,
            "message" => "Action item not found."
        ]);

        exit;
    }

    $checkMeeting = $pdo->prepare(
        "SELECT meeting_id FROM meetings
         WHERE meeting_id = :meeting_id"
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
        "SELECT user_id FROM users
         WHERE user_id = :owner_id"
    );

    $checkUser->execute([
        "owner_id" => $owner_id
    ]);

    if (!$checkUser->fetch()) {
        http_response_code(404);

        echo json_encode([
            "success" => false,
            "message" => "Assigned user not found."
        ]);

        exit;
    }

    $sql = "UPDATE action_items
            SET meeting_id = :meeting_id,
                owner_id = :owner_id,
                task_description = :task_description,
                due_date = :due_date,
                status = :status
            WHERE action_id = :action_id";

    $stmt = $pdo->prepare($sql);

    $stmt->execute([
        "meeting_id" => $meeting_id,
        "owner_id" => $owner_id,
        "task_description" => $task_description,
        "due_date" => $due_date,
        "status" => $status,
        "action_id" => $action_id
    ]);

    echo json_encode([
        "success" => true,
        "message" => "Action item updated successfully!"
    ]);

    exit;
}

// DELETE: Remove an action item
if ($_SERVER["REQUEST_METHOD"] === "DELETE") {

    requireSecretary();

    $data = json_decode(file_get_contents("php://input"), true);

    $action_id = filter_var(
        $data["action_id"] ?? "",
        FILTER_VALIDATE_INT,
        ["options" => ["min_range" => 1]]
    );

    if ($action_id === false) {
        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" => "Valid action item ID is required."
        ]);

        exit;
    }

    $checkAction = $pdo->prepare(
        "SELECT action_id FROM action_items
         WHERE action_id = :action_id"
    );

    $checkAction->execute([
        "action_id" => $action_id
    ]);

    if (!$checkAction->fetch()) {
        http_response_code(404);

        echo json_encode([
            "success" => false,
            "message" => "Action item not found."
        ]);

        exit;
    }

    $sql = "DELETE FROM action_items
            WHERE action_id = :action_id";

    $stmt = $pdo->prepare($sql);

    $stmt->execute([
        "action_id" => $action_id
    ]);

    echo json_encode([
        "success" => true,
        "message" => "Action item deleted successfully!"
    ]);

    exit;
}

?>
