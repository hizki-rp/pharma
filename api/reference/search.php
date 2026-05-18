<?php
require_once '../config/db.php';

$q = isset($_GET['q']) ? trim($_GET['q']) : '';

if (strlen($q) < 2) {
    echo json_encode(['success' => true, 'data' => []]);
    exit();
}

try {
    $term = '%' . $q . '%';

    // Search by name, generic name, strength, dosage form, or alias
    $stmt = $pdo->prepare("
        SELECT DISTINCT rm.id, rm.medicine_name, rm.generic_name, rm.strength,
               rm.dosage_form, rm.official_category, rm.manufacturer, rm.barcode,
               rm.aliases, rm.ai_tags
        FROM reference_medicines rm
        LEFT JOIN medicine_aliases ma ON ma.reference_medicine_id = rm.id
        WHERE rm.medicine_name LIKE :t1
           OR rm.generic_name  LIKE :t2
           OR rm.strength      LIKE :t3
           OR ma.alias_name    LIKE :t4
        ORDER BY
            CASE WHEN rm.medicine_name LIKE :exact THEN 0 ELSE 1 END,
            rm.medicine_name
        LIMIT 30
    ");
    $exact = $q . '%';
    $stmt->execute([':t1' => $term, ':t2' => $term, ':t3' => $term, ':t4' => $term, ':exact' => $exact]);
    $results = $stmt->fetchAll();

    // Attach aliases to each result
    foreach ($results as &$row) {
        $aliasStmt = $pdo->prepare("SELECT alias_name FROM medicine_aliases WHERE reference_medicine_id = ?");
        $aliasStmt->execute([$row['id']]);
        $row['alias_list'] = array_column($aliasStmt->fetchAll(), 'alias_name');
    }

    echo json_encode(['success' => true, 'data' => $results, 'query' => $q]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
?>
