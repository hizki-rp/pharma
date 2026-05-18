<?php
require_once '../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit();
}

$body = json_decode(file_get_contents('php://input'), true);
$required = ['batch_id', 'movement_type', 'quantity_change'];
foreach ($required as $field) {
    if (empty($body[$field]) && $body[$field] !== 0) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => "$field is required"]);
        exit();
    }
}

$validTypes = ['purchase', 'sale', 'adjustment', 'expired', 'damaged', 'return', 'transfer'];
if (!in_array($body['movement_type'], $validTypes)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid movement_type']);
    exit();
}

try {
    $pdo->beginTransaction();

    // Get current batch quantity
    $batchStmt = $pdo->prepare("SELECT id, quantity FROM medicine_batches WHERE id = ? FOR UPDATE");
    $batchStmt->execute([(int)$body['batch_id']]);
    $batch = $batchStmt->fetch();

    if (!$batch) {
        $pdo->rollBack();
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'Batch not found']);
        exit();
    }

    $change     = (int)$body['quantity_change'];
    $newBalance = $batch['quantity'] + $change;

    if ($newBalance < 0) {
        $pdo->rollBack();
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => "Insufficient stock. Available: {$batch['quantity']}"]);
        exit();
    }

    // Update batch quantity
    $updateStmt = $pdo->prepare("UPDATE medicine_batches SET quantity = ? WHERE id = ?");
    $updateStmt->execute([$newBalance, $batch['id']]);

    // Record movement
    $movStmt = $pdo->prepare("
        INSERT INTO stock_movements (batch_id, movement_type, quantity_change, balance_after, notes)
        VALUES (?, ?, ?, ?, ?)
    ");
    $movStmt->execute([
        $batch['id'],
        $body['movement_type'],
        $change,
        $newBalance,
        $body['notes'] ?? null
    ]);

    $pdo->commit();
    echo json_encode(['success' => true, 'new_balance' => $newBalance]);
} catch (PDOException $e) {
    $pdo->rollBack();
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
?>
