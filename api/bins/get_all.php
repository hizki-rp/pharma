<?php
require_once '../config/db.php';

try {
    $stmt = $pdo->prepare("
        SELECT b.*,
               COUNT(mb.id)            AS batch_count,
               COALESCE(SUM(mb.quantity), 0) AS total_qty,
               SUM(CASE WHEN mb.expiry_date < CURDATE() THEN 1 ELSE 0 END) AS expired_batches,
               SUM(CASE WHEN mb.expiry_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 60 DAY) THEN 1 ELSE 0 END) AS expiring_soon
        FROM bins b
        LEFT JOIN medicine_batches mb ON mb.bin_id = b.id
        GROUP BY b.id
        ORDER BY b.bin_code
    ");
    $stmt->execute();
    $bins = $stmt->fetchAll();

    echo json_encode(['success' => true, 'data' => $bins]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
?>
