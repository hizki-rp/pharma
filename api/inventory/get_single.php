<?php
require_once '../config/db.php';

$id = isset($_GET['id']) ? intval($_GET['id']) : 0;

if ($id <= 0) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Invalid ID"
    ]);
    exit();
}

try {
    $stmt = $pdo->prepare("SELECT * FROM medicines WHERE id = ?");
    $stmt->execute([$id]);
    $medicine = $stmt->fetch();
    
    if ($medicine) {
        // Convert numeric fields to proper types
        $medicine['quantity'] = (int)$medicine['quantity'];
        $medicine['buy_price'] = (float)$medicine['buy_price'];
        $medicine['sell_price'] = (float)$medicine['sell_price'];
        $medicine['id'] = (int)$medicine['id'];
        
        echo json_encode($medicine);
    } else {
        http_response_code(404);
        echo json_encode([
            "success" => false,
            "message" => "Medicine not found"
        ]);
    }
} catch(PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => $e->getMessage()
    ]);
}
?>
