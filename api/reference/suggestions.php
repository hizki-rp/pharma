<?php
require_once '../config/db.php';

try {
    // Common/fast-moving medicines (those with most batches or most recent additions)
    $stmt = $pdo->prepare("
        SELECT rm.id, rm.medicine_name, rm.generic_name, rm.strength,
               rm.dosage_form, rm.official_category,
               COUNT(mb.id) AS usage_count
        FROM reference_medicines rm
        LEFT JOIN medicine_batches mb ON mb.reference_medicine_id = rm.id
        GROUP BY rm.id
        ORDER BY usage_count DESC, rm.medicine_name ASC
        LIMIT 20
    ");
    $stmt->execute();
    $byUsage = $stmt->fetchAll();

    // Also return a selection by official category for discovery
    $catStmt = $pdo->prepare("
        SELECT official_category, COUNT(*) AS count
        FROM reference_medicines
        WHERE official_category IS NOT NULL
        GROUP BY official_category
        ORDER BY count DESC
    ");
    $catStmt->execute();
    $categories = $catStmt->fetchAll();

    echo json_encode([
        'success' => true,
        'suggestions' => $byUsage,
        'categories' => $categories
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
?>
