<?php
require_once '../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit();
}

$body = json_decode(file_get_contents('php://input'), true);
if (!$body || empty($body['item_id']) || !isset($body['counted_qty'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'item_id and counted_qty are required']);
    exit();
}

try {
    $stmt = $pdo->prepare("
        UPDATE count_session_items
        SET counted_qty = ?
        WHERE id = ?
    ");
    $stmt->execute([(int)$body['counted_qty'], (int)$body['item_id']]);
    echo json_encode(['success' => true]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
?>
