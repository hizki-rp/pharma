<?php
require_once '../config/db.php';

try {
    // Total medicines
    $stmt = $pdo->query("SELECT COUNT(*) as total FROM medicines");
    $total_medicines = $stmt->fetch()['total'];
    
    // Total stock
    $stmt = $pdo->query("SELECT SUM(quantity) as total FROM medicines");
    $total_stock = $stmt->fetch()['total'] ?? 0;
    
    // Sales today
    $stmt = $pdo->query("
        SELECT COALESCE(SUM(total_price), 0) as total 
        FROM sales 
        WHERE DATE(created_at) = CURDATE()
    ");
    $total_sales_today = $stmt->fetch()['total'];
    
    // Monthly sales
    $stmt = $pdo->query("
        SELECT COALESCE(SUM(total_price), 0) as total 
        FROM sales 
        WHERE MONTH(created_at) = MONTH(CURDATE()) 
        AND YEAR(created_at) = YEAR(CURDATE())
    ");
    $monthly_sales = $stmt->fetch()['total'];
    
    // Out of stock
    $stmt = $pdo->query("SELECT COUNT(*) as total FROM medicines WHERE quantity = 0");
    $out_of_stock = $stmt->fetch()['total'];
    
    // Expiring soon (60 days)
    $stmt = $pdo->query("
        SELECT COUNT(*) as total 
        FROM medicines 
        WHERE expiry_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 60 DAY)
    ");
    $expiring_soon = $stmt->fetch()['total'];
    
    // Low stock (quantity <= 10)
    $stmt = $pdo->query("SELECT COUNT(*) as total FROM medicines WHERE quantity > 0 AND quantity <= 10");
    $low_stock = $stmt->fetch()['total'];
    
    echo json_encode([
        "total_medicines" => (int)$total_medicines,
        "total_stock" => (int)$total_stock,
        "total_sales_today" => (float)$total_sales_today,
        "monthly_sales" => (float)$monthly_sales,
        "out_of_stock" => (int)$out_of_stock,
        "expiring_soon" => (int)$expiring_soon,
        "low_stock" => (int)$low_stock
    ]);
} catch(PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => $e->getMessage()
    ]);
}
?>
