<?php
require_once '../config/db.php';

$barcode = isset($_GET['barcode']) ? trim($_GET['barcode']) : '';

if (empty($barcode)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Barcode is required']);
    exit();
}

try {
    // First: exact match on reference_medicines.barcode
    $stmt = $pdo->prepare("
        SELECT rm.*, 'direct' AS match_source, 100 AS confidence_score
        FROM reference_medicines rm
        WHERE rm.barcode = ?
        LIMIT 1
    ");
    $stmt->execute([$barcode]);
    $result = $stmt->fetch();

    if (!$result) {
        // Second: search reference_barcodes table
        $stmt2 = $pdo->prepare("
            SELECT rm.*, 'barcode_table' AS match_source, rb.confidence_score
            FROM reference_barcodes rb
            JOIN reference_medicines rm ON rm.id = rb.reference_medicine_id
            WHERE rb.barcode = ?
            ORDER BY rb.confidence_score DESC
            LIMIT 1
        ");
        $stmt2->execute([$barcode]);
        $result = $stmt2->fetch();
    }

    if ($result) {
        // Attach aliases
        $aliasStmt = $pdo->prepare("SELECT alias_name FROM medicine_aliases WHERE reference_medicine_id = ?");
        $aliasStmt->execute([$result['id']]);
        $result['alias_list'] = array_column($aliasStmt->fetchAll(), 'alias_name');

        echo json_encode(['success' => true, 'found' => true, 'data' => $result]);
    } else {
        echo json_encode(['success' => true, 'found' => false, 'barcode' => $barcode]);
    }
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
?>
