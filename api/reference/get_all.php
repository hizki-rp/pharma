<?php
require_once '../config/db.php';

$category = isset($_GET['category']) ? trim($_GET['category']) : '';
$page     = max(1, (int)($_GET['page'] ?? 1));
$limit    = min(100, max(10, (int)($_GET['limit'] ?? 50)));
$offset   = ($page - 1) * $limit;

try {
    $where  = $category ? "WHERE rm.official_category = :cat" : "";
    $params = $category ? [':cat' => $category] : [];

    $countStmt = $pdo->prepare("SELECT COUNT(*) FROM reference_medicines rm $where");
    $countStmt->execute($params);
    $total = (int)$countStmt->fetchColumn();

    $params[':limit']  = $limit;
    $params[':offset'] = $offset;
    $stmt = $pdo->prepare("
        SELECT id, medicine_name, generic_name, strength, dosage_form,
               official_category, manufacturer, barcode, created_at
        FROM reference_medicines rm
        $where
        ORDER BY medicine_name
        LIMIT :limit OFFSET :offset
    ");
    // PDO requires bindValue for LIMIT/OFFSET with ATTR_EMULATE_PREPARES=false
    if ($category) $stmt->bindValue(':cat', $category);
    $stmt->bindValue(':limit',  $limit,  PDO::PARAM_INT);
    $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
    $stmt->execute();
    $data = $stmt->fetchAll();

    echo json_encode([
        'success' => true,
        'data'    => $data,
        'total'   => $total,
        'page'    => $page,
        'limit'   => $limit,
        'pages'   => (int)ceil($total / $limit)
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
?>
