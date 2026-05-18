<?php
require_once '../config/db.php';

$data = json_decode(file_get_contents("php://input"), true);

if (!$data || !isset($data['medicine_id']) || !isset($data['quantity_sold'])) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Invalid input data"
    ]);
    exit();
}

try {
    $pdo->beginTransaction();
    
    // Check stock availability
    $stmt = $pdo->prepare("SELECT quantity FROM medicines WHERE id = ?");
    $stmt->execute([$data['medicine_id']]);
    $medicine = $stmt->fetch();
    
    if (!$medicine) {
        throw new Exception("Medicine not found");
    }
    
    if ($medicine['quantity'] < $data['quantity_sold']) {
        throw new Exception("Insufficient stock");
    }
    
    // Create sale record
    $stmt = $pdo->prepare("
        INSERT INTO sales (medicine_id, medicine_name, quantity_sold, unit_price, total_price, customer_name)
        VALUES (?, ?, ?, ?, ?, ?)
    ");
    $stmt->execute([
        $data['medicine_id'],
        $data['medicine_name'],
        $data['quantity_sold'],
        $data['unit_price'],
        $data['total_price'],
        isset($data['customer_name']) ? $data['customer_name'] : null
    ]);
    
    // Update medicine quantity
    $stmt = $pdo->prepare("UPDATE medicines SET quantity = quantity - ? WHERE id = ?");
    $stmt->execute([$data['quantity_sold'], $data['medicine_id']]);
    
    $pdo->commit();
    
    echo json_encode([
        "success" => true,
        "message" => "Sale completed successfully",
        "id" => $pdo->lastInsertId()
    ]);
} catch(Exception $e) {
    $pdo->rollBack();
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => $e->getMessage()
    ]);
}
?>
