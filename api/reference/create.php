<?php
require_once '../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit();
}

$body = json_decode(file_get_contents('php://input'), true);
if (!$body || empty($body['medicine_name'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'medicine_name is required']);
    exit();
}

try {
    $pdo->beginTransaction();

    $stmt = $pdo->prepare("
        INSERT INTO reference_medicines
            (medicine_name, generic_name, strength, dosage_form,
             manufacturer, official_category, country, barcode, aliases, ai_tags)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ");
    $stmt->execute([
        $body['medicine_name'],
        $body['generic_name']     ?? null,
        $body['strength']         ?? null,
        $body['dosage_form']      ?? null,
        $body['manufacturer']     ?? null,
        $body['official_category'] ?? null,
        $body['country']          ?? 'Ethiopia',
        $body['barcode']          ?? null,
        $body['aliases']          ?? null,
        $body['ai_tags']          ?? null,
    ]);
    $refId = (int)$pdo->lastInsertId();

    // Insert aliases array if provided
    if (!empty($body['alias_list']) && is_array($body['alias_list'])) {
        $aliasStmt = $pdo->prepare("INSERT INTO medicine_aliases (reference_medicine_id, alias_name) VALUES (?, ?)");
        foreach ($body['alias_list'] as $alias) {
            $alias = trim($alias);
            if ($alias) $aliasStmt->execute([$refId, $alias]);
        }
    }

    // Insert barcodes array if provided
    if (!empty($body['barcodes']) && is_array($body['barcodes'])) {
        $bcStmt = $pdo->prepare("
            INSERT INTO reference_barcodes (reference_medicine_id, barcode, country, confidence_score)
            VALUES (?, ?, ?, ?)
        ");
        foreach ($body['barcodes'] as $bc) {
            $bcStmt->execute([
                $refId,
                $bc['barcode'],
                $bc['country'] ?? 'Ethiopia',
                $bc['confidence_score'] ?? 100.00
            ]);
        }
    }

    $pdo->commit();
    echo json_encode(['success' => true, 'id' => $refId]);
} catch (PDOException $e) {
    $pdo->rollBack();
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
?>
