<?php
require_once '../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit();
}

$body = json_decode(file_get_contents('php://input'), true);
if (!$body || empty($body['id'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'id is required']);
    exit();
}

try {
    $stmt = $pdo->prepare("
        UPDATE medicine_batches
        SET medicine_name          = COALESCE(:medicine_name, medicine_name),
            generic_name           = :generic_name,
            batch_number           = :batch_number,
            expiry_date            = :expiry_date,
            buy_price              = COALESCE(:buy_price, buy_price),
            sell_price             = COALESCE(:sell_price, sell_price),
            supplier               = :supplier,
            bin_id                 = :bin_id,
            reference_medicine_id  = :ref_id
        WHERE id = :id
    ");
    $stmt->execute([
        ':medicine_name' => $body['medicine_name'] ?? null,
        ':generic_name'  => $body['generic_name']  ?? null,
        ':batch_number'  => $body['batch_number']  ?? null,
        ':expiry_date'   => $body['expiry_date']   ?? null,
        ':buy_price'     => $body['buy_price']     ?? null,
        ':sell_price'    => $body['sell_price']    ?? null,
        ':supplier'      => $body['supplier']      ?? null,
        ':bin_id'        => $body['bin_id']        ?? null,
        ':ref_id'        => $body['reference_medicine_id'] ?? null,
        ':id'            => (int)$body['id'],
    ]);
    echo json_encode(['success' => true]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
?>
