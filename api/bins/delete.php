<?php
require_once '../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit();
}

$body = json_decode(file_get_contents('php://input'), true);
if (!$body || empty($body['id'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'id is required']);
    exit();
}

try {
    // Check if bin has active batches with stock
    $check = $pdo->prepare("SELECT COUNT(*) FROM medicine_batches WHERE bin_id = ? AND quantity > 0");
    $check->execute([(int)$body['id']]);
    if ((int)$check->fetchColumn() > 0) {
        http_response_code(409);
        echo json_encode(['success' => false, 'message' => 'Cannot delete bin with active stock. Move or clear stock first.']);
        exit();
    }

    $stmt = $pdo->prepare("DELETE FROM bins WHERE id = ?");
    $stmt->execute([(int)$body['id']]);
    echo json_encode(['success' => true]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
?>
