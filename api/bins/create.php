<?php
require_once '../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit();
}

$body = json_decode(file_get_contents('php://input'), true);
if (!$body || empty($body['bin_code']) || empty($body['bin_name'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'bin_code and bin_name are required']);
    exit();
}

try {
    $stmt = $pdo->prepare("
        INSERT INTO bins (bin_code, bin_name, category_name, location_description)
        VALUES (?, ?, ?, ?)
    ");
    $stmt->execute([
        strtoupper(trim($body['bin_code'])),
        trim($body['bin_name']),
        $body['category_name']       ?? null,
        $body['location_description'] ?? null,
    ]);
    echo json_encode(['success' => true, 'id' => (int)$pdo->lastInsertId()]);
} catch (PDOException $e) {
    if ($e->getCode() === '23000') {
        http_response_code(409);
        echo json_encode(['success' => false, 'message' => 'Bin code already exists']);
    } else {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => $e->getMessage()]);
    }
}
?>
