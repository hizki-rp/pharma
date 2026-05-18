<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET");

$barcode = isset($_GET['barcode']) ? trim($_GET['barcode']) : '';

if (empty($barcode)) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Barcode required"
    ]);
    exit();
}

// Try multiple barcode lookup APIs
$productData = null;

// 1. Try Open Food Facts API (free, no key required)
$productData = lookupOpenFoodFacts($barcode);

// 2. If not found, try UPC Item DB (free, no key required)
if (!$productData) {
    $productData = lookupUPCItemDB($barcode);
}

// 3. If not found, try Barcode Lookup (requires API key - optional)
// if (!$productData) {
//     $productData = lookupBarcodeLookup($barcode);
// }

if ($productData) {
    echo json_encode([
        "success" => true,
        "product" => $productData
    ]);
} else {
    http_response_code(404);
    echo json_encode([
        "success" => false,
        "message" => "Product not found in external databases",
        "barcode" => $barcode
    ]);
}

function lookupOpenFoodFacts($barcode) {
    $url = "https://world.openfoodfacts.org/api/v0/product/{$barcode}.json";
    
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_TIMEOUT, 5);
    curl_setopt($ch, CURLOPT_USERAGENT, 'PharmaCare/1.0');
    
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    
    if ($httpCode === 200) {
        $data = json_decode($response, true);
        
        if (isset($data['status']) && $data['status'] === 1 && isset($data['product'])) {
            $product = $data['product'];
            
            return [
                'barcode' => $barcode,
                'name' => $product['product_name'] ?? $product['generic_name'] ?? 'Unknown Product',
                'brand' => $product['brands'] ?? '',
                'category' => $product['categories'] ?? '',
                'description' => $product['ingredients_text'] ?? '',
                'image_url' => $product['image_url'] ?? '',
                'source' => 'Open Food Facts'
            ];
        }
    }
    
    return null;
}

function lookupUPCItemDB($barcode) {
    $url = "https://api.upcitemdb.com/prod/trial/lookup?upc={$barcode}";
    
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_TIMEOUT, 5);
    curl_setopt($ch, CURLOPT_USERAGENT, 'PharmaCare/1.0');
    
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    
    if ($httpCode === 200) {
        $data = json_decode($response, true);
        
        if (isset($data['items']) && count($data['items']) > 0) {
            $item = $data['items'][0];
            
            return [
                'barcode' => $barcode,
                'name' => $item['title'] ?? 'Unknown Product',
                'brand' => $item['brand'] ?? '',
                'category' => $item['category'] ?? '',
                'description' => $item['description'] ?? '',
                'image_url' => $item['images'][0] ?? '',
                'source' => 'UPC Item DB'
            ];
        }
    }
    
    return null;
}

// Optional: Barcode Lookup API (requires API key)
// Sign up at: https://www.barcodelookup.com/api
function lookupBarcodeLookup($barcode) {
    $apiKey = 'YOUR_API_KEY_HERE'; // Replace with your API key
    
    if ($apiKey === 'YOUR_API_KEY_HERE') {
        return null; // Skip if no API key
    }
    
    $url = "https://api.barcodelookup.com/v3/products?barcode={$barcode}&key={$apiKey}";
    
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_TIMEOUT, 5);
    
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    
    if ($httpCode === 200) {
        $data = json_decode($response, true);
        
        if (isset($data['products']) && count($data['products']) > 0) {
            $product = $data['products'][0];
            
            return [
                'barcode' => $barcode,
                'name' => $product['title'] ?? 'Unknown Product',
                'brand' => $product['brand'] ?? '',
                'category' => $product['category'] ?? '',
                'description' => $product['description'] ?? '',
                'image_url' => $product['images'][0] ?? '',
                'source' => 'Barcode Lookup'
            ];
        }
    }
    
    return null;
}
?>
