<?php
require_once '../config/db.php';

$period = isset($_GET['period']) ? $_GET['period'] : 'all';

try {
    $query = "SELECT * FROM sales";
    
    switch($period) {
        case 'today':
            $query .= " WHERE DATE(created_at) = CURDATE()";
            break;
        case 'week':
            $query .= " WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)";
            break;
        case 'month':
            $query .= " WHERE MONTH(created_at) = MONTH(CURDATE()) AND YEAR(created_at) = YEAR(CURDATE())";
            break;
    }
    
    $query .= " ORDER BY created_at DESC";
    
    $stmt = $pdo->query($query);
    $sales = $stmt->fetchAll();
    
    // Convert numeric fields to proper types
    foreach ($sales as &$sale) {
        $sale['id'] = (int)$sale['id'];
        $sale['medicine_id'] = (int)$sale['medicine_id'];
        $sale['quantity_sold'] = (int)$sale['quantity_sold'];
        $sale['unit_price'] = (float)$sale['unit_price'];
        $sale['total_price'] = (float)$sale['total_price'];
    }
    
    echo json_encode($sales);
} catch(PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => $e->getMessage()
    ]);
}
?>
