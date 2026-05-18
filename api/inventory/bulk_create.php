<?php
require_once '../config/db.php';

$data = json_decode(file_get_contents("php://input"), true);

if (!$data || !isset($data['medicines']) || !is_array($data['medicines'])) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Invalid input data"
    ]);
    exit();
}

try {
    $pdo->beginTransaction();
    
    $stmt = $pdo->prepare("
        INSERT INTO medicines (
            medicine_name, generic_name, category, batch_number,
            expiry_date, quantity, buy_price, sell_price,
            supplier, barcode, description
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ");
    
    $count = 0;
    foreach ($data['medicines'] as $medicine) {
        $stmt->execute([
            $medicine['medicine_name'] ?? '',
            $medicine['generic_name'] ?? '',
            $medicine['category'] ?? '',
            $medicine['batch_number'] ?? '',
            $medicine['expiry_date'] ?? null,
            $medicine['quantity'] ?? 0,
            $medicine['buy_price'] ?? 0,
            $medicine['sell_price'] ?? 0,
            $medicine['supplier'] ?? '',
            $medicine['barcode'] ?? '',
            $medicine['description'] ?? ''
        ]);
        $count++;
    }
    
    $pdo->commit();
    
    echo json_encode([
        "success" => true,
        "message" => "$count medicines imported successfully"
    ]);
} catch(PDOException $e) {
    $pdo->rollBack();
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => $e->getMessage()
    ]);
}
?>
