<?php
require_once '../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit();
}

$body = json_decode(file_get_contents('php://input'), true);
if (!$body || empty($body['bin_id'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'bin_id is required']);
    exit();
}

$binId = (int)$body['bin_id'];

try {
    $pdo->beginTransaction();

    // Only one open session per bin at a time
    $checkStmt = $pdo->prepare("SELECT id FROM count_sessions WHERE bin_id = ? AND status = 'open'");
    $checkStmt->execute([$binId]);
    if ($checkStmt->fetch()) {
        $pdo->rollBack();
        http_response_code(409);
        echo json_encode(['success' => false, 'message' => 'An open count session already exists for this bin']);
        exit();
    }

    $sessionName = $body['session_name'] ?? ('Count Session ' . date('Y-m-d H:i'));

    $stmt = $pdo->prepare("
        INSERT INTO count_sessions (session_name, bin_id, notes)
        VALUES (?, ?, ?)
    ");
    $stmt->execute([$sessionName, $binId, $body['notes'] ?? null]);
    $sessionId = (int)$pdo->lastInsertId();

    // Snapshot expected quantities from current batches
    $batchStmt = $pdo->prepare("SELECT id, quantity FROM medicine_batches WHERE bin_id = ? AND quantity > 0");
    $batchStmt->execute([$binId]);
    $batches = $batchStmt->fetchAll();

    $itemStmt = $pdo->prepare("
        INSERT INTO count_session_items (session_id, batch_id, expected_qty)
        VALUES (?, ?, ?)
    ");
    foreach ($batches as $batch) {
        $itemStmt->execute([$sessionId, $batch['id'], $batch['quantity']]);
    }

    $pdo->commit();
    echo json_encode(['success' => true, 'session_id' => $sessionId, 'item_count' => count($batches)]);
} catch (PDOException $e) {
    $pdo->rollBack();
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
?>
