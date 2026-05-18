<?php
require_once '../config/db.php';

$batchId = isset($_GET['batch_id']) ? (int)$_GET['batch_id'] : 0;
if (!$batchId) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'batch_id is required']);
    exit();
}

try {
    $stmt = $pdo->prepare("
        SELECT sm.*,
               mb.medicine_name, mb.batch_number
        FROM stock_movements sm
        JOIN medicine_batches mb ON mb.id = sm.batch_id
        WHERE sm.batch_id = ?
        ORDER BY sm.created_at ASC
    ");
    $stmt->execute([$batchId]);

    echo json_encode(['success' => true, 'data' => $stmt->fetchAll()]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
?>
