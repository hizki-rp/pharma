<?php
require_once '../config/db.php';

$sessionId = isset($_GET['id'])     ? (int)$_GET['id']     : 0;
$binId      = isset($_GET['bin_id']) ? (int)$_GET['bin_id'] : 0;

if (!$sessionId && !$binId) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'id or bin_id is required']);
    exit();
}

try {
    if ($sessionId) {
        $stmt = $pdo->prepare("SELECT * FROM count_sessions WHERE id = ?");
        $stmt->execute([$sessionId]);
    } else {
        $stmt = $pdo->prepare("SELECT * FROM count_sessions WHERE bin_id = ? AND status = 'open' ORDER BY created_at DESC LIMIT 1");
        $stmt->execute([$binId]);
    }
    $session = $stmt->fetch();

    if (!$session) {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'Session not found']);
        exit();
    }

    // Get items with batch info
    $itemStmt = $pdo->prepare("
        SELECT csi.*,
               mb.medicine_name, mb.batch_number, mb.expiry_date, mb.quantity AS current_qty,
               (csi.counted_qty - csi.expected_qty) AS discrepancy
        FROM count_session_items csi
        JOIN medicine_batches mb ON mb.id = csi.batch_id
        WHERE csi.session_id = ?
        ORDER BY mb.medicine_name
    ");
    $itemStmt->execute([$session['id']]);
    $session['items'] = $itemStmt->fetchAll();

    echo json_encode(['success' => true, 'data' => $session]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
?>
