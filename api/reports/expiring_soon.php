<?php
require_once '../config/db.php';

try {
    $stmt = $pdo->query("
        SELECT * FROM medicines 
        WHERE expiry_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 60 DAY)
        ORDER BY expiry_date ASC
    ");
    $medicines = $stmt->fetchAll();
    
    // Convert numeric fields to proper types
    foreach ($medicines as &$medicine) {
        $medicine['quantity'] = (int)$medicine['quantity'];
        $medicine['buy_price'] = (float)$medicine['buy_price'];
        $medicine['sell_price'] = (float)$medicine['sell_price'];
        $medicine['id'] = (int)$medicine['id'];
    }
    
    echo json_encode($medicines);
} catch(PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => $e->getMessage()
    ]);
}
?>
