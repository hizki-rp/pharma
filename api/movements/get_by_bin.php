<?php
require_once '../config/db.php';

$binId = isset($_GET['bin_id']) ? (int)$_GET['bin_id'] : 0;
$limit = min(200, max(20, (int)($_GET['limit'] ?? 50)));

if (!$binId) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'bin_id is required']);
    exit();
}

try {
    $stmt = $pdo->prepare("
        SELECT sm.*,
               mb.medicine_name, mb.batch_number, mb.expiry_date
        FROM stock_movements sm
        JOIN medicine_batches mb ON mb.id = sm.batch_id
        WHERE mb.bin_id = ?
        ORDER BY sm.created_at DESC
        LIMIT ?
    ");
    $stmt->bindValue(1, $binId, PDO::PARAM_INT);
    $stmt->bindValue(2, $limit, PDO::PARAM_INT);
    $stmt->execute();

    echo json_encode(['success' => true, 'data' => $stmt->fetchAll()]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
?>
