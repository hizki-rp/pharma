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
        UPDATE bins
        SET bin_code             = COALESCE(:bin_code, bin_code),
            bin_name             = COALESCE(:bin_name, bin_name),
            category_name        = :category_name,
            location_description = :location_description
        WHERE id = :id
    ");
    $stmt->execute([
        ':bin_code'             => isset($body['bin_code']) ? strtoupper(trim($body['bin_code'])) : null,
        ':bin_name'             => $body['bin_name'] ?? null,
        ':category_name'        => $body['category_name'] ?? null,
        ':location_description' => $body['location_description'] ?? null,
        ':id'                   => (int)$body['id'],
    ]);
    echo json_encode(['success' => true]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
?>
