<?php
require_once '../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit();
}

$body = json_decode(file_get_contents('php://input'), true);
if (!$body || empty($body['medicine_name']) || empty($body['quantity'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'medicine_name and quantity are required']);
    exit();
}

$qty = (int)$body['quantity'];
if ($qty <= 0) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Quantity must be greater than 0']);
    exit();
}

try {
    $pdo->beginTransaction();

    $stmt = $pdo->prepare("
        INSERT INTO medicine_batches
            (reference_medicine_id, medicine_name, generic_name, batch_number,
             expiry_date, quantity, buy_price, sell_price, supplier, bin_id)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ");
    $stmt->execute([
        $body['reference_medicine_id'] ?? null,
        trim($body['medicine_name']),
        $body['generic_name']   ?? null,
        $body['batch_number']   ?? null,
        $body['expiry_date']    ?? null,
        $qty,
        $body['buy_price']      ?? 0,
        $body['sell_price']     ?? 0,
        $body['supplier']       ?? null,
        $body['bin_id']         ?? null,
    ]);
    $batchId = (int)$pdo->lastInsertId();

    // Create initial purchase movement record
    $movStmt = $pdo->prepare("
        INSERT INTO stock_movements (batch_id, movement_type, quantity_change, balance_after, notes)
        VALUES (?, 'purchase', ?, ?, ?)
    ");
    $movStmt->execute([$batchId, $qty, $qty, $body['notes'] ?? 'Initial stock purchase']);

    $pdo->commit();
    echo json_encode(['success' => true, 'id' => $batchId]);
} catch (PDOException $e) {
    $pdo->rollBack();
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
?>
