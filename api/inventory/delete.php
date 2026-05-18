<?php
require_once '../config/db.php';

$data = json_decode(file_get_contents("php://input"), true);

if (!$data || !isset($data['id'])) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Invalid input data"
    ]);
    exit();
}

try {
    $stmt = $pdo->prepare("DELETE FROM medicines WHERE id = ?");
    $stmt->execute([$data['id']]);
    
    echo json_encode([
        "success" => true,
        "message" => "Medicine deleted successfully"
    ]);
} catch(PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => $e->getMessage()
    ]);
}
?>
