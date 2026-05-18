<?php
require_once '../config/db.php';

$binId = isset($_GET['bin_id']) ? (int)$_GET['bin_id'] : 0;
if (!$binId) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'bin_id is required']);
    exit();
}

try {
    $stmt = $pdo->prepare("
        SELECT mb.*,
               rm.official_category, rm.dosage_form AS ref_dosage_form,
               CASE
                   WHEN mb.expiry_date < CURDATE()                                             THEN 'expired'
                   WHEN mb.expiry_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 60 DAY) THEN 'expiring_soon'
                   ELSE 'ok'
               END AS expiry_status
        FROM medicine_batches mb
        LEFT JOIN reference_medicines rm ON rm.id = mb.reference_medicine_id
        WHERE mb.bin_id = :bin_id
        ORDER BY mb.expiry_date ASC, mb.medicine_name ASC
    ");
    $stmt->execute([':bin_id' => $binId]);
    $batches = $stmt->fetchAll();

    echo json_encode(['success' => true, 'data' => $batches]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
?>
