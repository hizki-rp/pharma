<?php
require_once '../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit();
}

$body = json_decode(file_get_contents('php://input'), true);
if (!$body || empty($body['session_id'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'session_id is required']);
    exit();
}

$applyAdjustments = !empty($body['apply_adjustments']);

try {
    $pdo->beginTransaction();

    $sessionStmt = $pdo->prepare("SELECT * FROM count_sessions WHERE id = ? AND status = 'open'");
    $sessionStmt->execute([(int)$body['session_id']]);
    $session = $sessionStmt->fetch();

    if (!$session) {
        $pdo->rollBack();
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'Open session not found']);
        exit();
    }

    if ($applyAdjustments) {
        // Apply counted quantities as adjustments to batches
        $itemStmt = $pdo->prepare("
            SELECT csi.*, mb.quantity AS current_qty
            FROM count_session_items csi
            JOIN medicine_batches mb ON mb.id = csi.batch_id
            WHERE csi.session_id = ? AND csi.counted_qty IS NOT NULL
        ");
        $itemStmt->execute([$session['id']]);
        $items = $itemStmt->fetchAll();

        foreach ($items as $item) {
            $discrepancy = (int)$item['counted_qty'] - (int)$item['expected_qty'];
            if ($discrepancy !== 0) {
                // Update batch quantity
                $updateStmt = $pdo->prepare("UPDATE medicine_batches SET quantity = ? WHERE id = ?");
                $updateStmt->execute([(int)$item['counted_qty'], $item['batch_id']]);

                // Record adjustment movement
                $movStmt = $pdo->prepare("
                    INSERT INTO stock_movements
                        (batch_id, movement_type, quantity_change, balance_after, notes)
                    VALUES (?, 'adjustment', ?, ?, ?)
                ");
                $movStmt->execute([
                    $item['batch_id'],
                    $discrepancy,
                    (int)$item['counted_qty'],
                    "Count session #{$session['id']} adjustment"
                ]);
            }
        }
    }

    // Close session
    $closeStmt = $pdo->prepare("
        UPDATE count_sessions
        SET status = 'completed', completed_at = NOW()
        WHERE id = ?
    ");
    $closeStmt->execute([$session['id']]);

    $pdo->commit();
    echo json_encode(['success' => true, 'adjustments_applied' => $applyAdjustments]);
} catch (PDOException $e) {
    $pdo->rollBack();
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
?>
