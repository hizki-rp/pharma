<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET");

require_once '../config/db.php';

$barcode = isset($_GET['barcode']) ? trim($_GET['barcode']) : '';

if (empty($barcode)) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Barcode required"
    ]);
    exit();
}

try {
    $stmt = $pdo->prepare("
        SELECT * FROM medicines 
        WHERE barcode = ? 
        LIMIT 1
    ");
    $stmt->execute([$barcode]);
    $medicine = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if ($medicine) {
        // Convert numeric fields to proper types
        $medicine['id'] = (int)$medicine['id'];
        $medicine['quantity'] = (int)$medicine['quantity'];
        $medicine['buy_price'] = (float)$medicine['buy_price'];
        $medicine['sell_price'] = (float)$medicine['sell_price'];
        
        echo json_encode([
            "success" => true,
            "medicine" => $medicine
        ]);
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
