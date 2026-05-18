<?php
require_once '../config/db.php';

try {
    $stmt = $pdo->query("
        SELECT * FROM sales 
        WHERE DATE(created_at) = CURDATE()
        ORDER BY created_at DESC
    ");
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
