<?php
require_once '../config/db.php';

$id = isset($_GET['id']) ? (int)$_GET['id'] : 0;
if (!$id) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'id is required']);
    exit();
}

try {
    $stmt = $pdo->prepare("SELECT * FROM bins WHERE id = ?");
    $stmt->execute([$id]);
    $bin = $stmt->fetch();

    if (!$bin) {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'Bin not found']);
        exit();
    }

    // Get all batches for this bin with movement summary
    $batchStmt = $pdo->prepare("
        SELECT mb.*,
               rm.official_category,
               CASE
                   WHEN mb.expiry_date < CURDATE()                                             THEN 'expired'
                   WHEN mb.expiry_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 60 DAY) THEN 'expiring_soon'
                   ELSE 'ok'
               END AS expiry_status
        FROM medicine_batches mb
        LEFT JOIN reference_medicines rm ON rm.id = mb.reference_medicine_id
        WHERE mb.bin_id = ?
        ORDER BY mb.expiry_date ASC, mb.medicine_name ASC
    ");
    $batchStmt->execute([$id]);
    $batches = $batchStmt->fetchAll();

    $bin['batches'] = $batches;

    echo json_encode(['success' => true, 'data' => $bin]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
?>
