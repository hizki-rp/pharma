<?php
require_once '../config/db.php';

$search  = isset($_GET['q'])      ? trim($_GET['q'])      : '';
$binId   = isset($_GET['bin_id']) ? (int)$_GET['bin_id'] : 0;
$expiry  = isset($_GET['expiry']) ? trim($_GET['expiry']) : ''; // 'expired' | 'expiring_soon'

try {
    $where  = [];
    $params = [];

    if ($search) {
        $where[]             = "(mb.medicine_name LIKE :q OR mb.batch_number LIKE :q2 OR mb.supplier LIKE :q3)";
        $term                = '%' . $search . '%';
        $params[':q']        = $term;
        $params[':q2']       = $term;
        $params[':q3']       = $term;
    }
    if ($binId) {
        $where[]             = "mb.bin_id = :bin_id";
        $params[':bin_id']   = $binId;
    }
    if ($expiry === 'expired') {
        $where[] = "mb.expiry_date < CURDATE()";
    } elseif ($expiry === 'expiring_soon') {
        $where[] = "mb.expiry_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 60 DAY)";
    }

    $whereClause = $where ? 'WHERE ' . implode(' AND ', $where) : '';

    $stmt = $pdo->prepare("
        SELECT mb.*,
               b.bin_code, b.bin_name,
               rm.official_category,
               CASE
                   WHEN mb.expiry_date < CURDATE()                                             THEN 'expired'
                   WHEN mb.expiry_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 60 DAY) THEN 'expiring_soon'
                   ELSE 'ok'
               END AS expiry_status
        FROM medicine_batches mb
        LEFT JOIN bins b  ON b.id  = mb.bin_id
        LEFT JOIN reference_medicines rm ON rm.id = mb.reference_medicine_id
        $whereClause
        ORDER BY mb.expiry_date ASC, mb.medicine_name ASC
    ");
    $stmt->execute($params);

    echo json_encode(['success' => true, 'data' => $stmt->fetchAll()]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
?>
