<?php
require_once '../config/db.php';

$data = json_decode(file_get_contents("php://input"), true);

if (!$data || !isset($data['id'])) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Invalid input data"
    ]);
    exit();
}

try {
    $stmt = $pdo->prepare("
        UPDATE medicines SET
            medicine_name = ?,
            generic_name = ?,
            category = ?,
            batch_number = ?,
            expiry_date = ?,
            quantity = ?,
            buy_price = ?,
            sell_price = ?,
            supplier = ?,
            barcode = ?,
            description = ?
        WHERE id = ?
    ");
    
    $stmt->execute([
        $data['medicine_name'],
        $data['generic_name'] ?? '',
        $data['category'] ?? '',
        $data['batch_number'] ?? '',
        $data['expiry_date'] ?? null,
        $data['quantity'] ?? 0,
        $data['buy_price'] ?? 0,
        $data['sell_price'] ?? 0,
        $data['supplier'] ?? '',
        $data['barcode'] ?? '',
        $data['description'] ?? '',
        $data['id']
    ]);
    
    echo json_encode([
        "success" => true,
        "message" => "Medicine updated successfully"
    ]);
} catch(PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => $e->getMessage()
    ]);
}
?>
