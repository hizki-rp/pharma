-- Run inside your Hostinger database (u170619435_pharma2)
-- Do NOT include CREATE DATABASE or USE statements on Hostinger

-- Medicines Table
CREATE TABLE IF NOT EXISTS medicines (
    id INT AUTO_INCREMENT PRIMARY KEY,
    medicine_name VARCHAR(255) NOT NULL,
    generic_name VARCHAR(255),
    category VARCHAR(100),
    batch_number VARCHAR(100),
    expiry_date DATE,
    quantity INT DEFAULT 0,
    buy_price DECIMAL(10,2) DEFAULT 0.00,
    sell_price DECIMAL(10,2) DEFAULT 0.00,
    supplier VARCHAR(255),
    barcode VARCHAR(255),
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_medicine_name (medicine_name),
    INDEX idx_expiry_date (expiry_date),
    INDEX idx_quantity (quantity)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Sales Table
CREATE TABLE IF NOT EXISTS sales (
    id INT AUTO_INCREMENT PRIMARY KEY,
    medicine_id INT NOT NULL,
    medicine_name VARCHAR(255) NOT NULL,
    quantity_sold INT NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    customer_name VARCHAR(255) DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (medicine_id) REFERENCES medicines(id) ON DELETE CASCADE,
    INDEX idx_created_at (created_at),
    INDEX idx_medicine_id (medicine_id),
    INDEX idx_customer_name (customer_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Reference Medicine System + Bin Card Architecture
-- Run database/migrations/001_reference_bins.sql for full setup
-- ============================================================

-- Quick reference: key new tables added in migration 001:
--   reference_medicines  – LIDE Ethiopia medicine intelligence layer
--   reference_barcodes   – multiple barcodes per reference medicine
--   medicine_aliases     – trade names, local names
--   pharmacy_categories  – custom operational categories
--   bins                 – physical shelves, drawers, cabinets
--   medicine_batches     – actual stock linked to reference + bin
--   stock_movements      – digital bin card ledger (all qty changes)
--   count_sessions       – physical inventory count sessions
--   count_session_items  – items counted per session

-- Sample Data (Optional)
INSERT INTO medicines (medicine_name, generic_name, category, batch_number, expiry_date, quantity, buy_price, sell_price, supplier, barcode, description) VALUES
('Paracetamol 500mg', 'Acetaminophen', 'Pain Relief', 'PCM2026A', '2027-05-01', 150, 10.00, 15.00, 'ABC Pharma', '123456789', 'Pain relief and fever reducer'),
('Amoxicillin 250mg', 'Amoxicillin', 'Antibiotic', 'AMX2026B', '2027-08-15', 200, 20.00, 35.00, 'XYZ Pharma', '987654321', 'Antibiotic for bacterial infections'),
('Ibuprofen 400mg', 'Ibuprofen', 'Pain Relief', 'IBU2026C', '2027-03-20', 100, 12.00, 18.00, 'ABC Pharma', '456789123', 'Anti-inflammatory pain reliever'),
('Cetirizine 10mg', 'Cetirizine', 'Antihistamine', 'CET2026D', '2026-12-10', 80, 8.00, 12.00, 'MediCare', '789123456', 'Allergy relief medication'),
('Omeprazole 20mg', 'Omeprazole', 'Antacid', 'OME2026E', '2027-06-30', 120, 15.00, 22.00, 'HealthPlus', '321654987', 'Reduces stomach acid');
