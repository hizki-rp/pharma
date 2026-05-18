-- ============================================================
-- Migration 001: Reference Medicine System + Bin Card Architecture
-- Run this inside your Hostinger database (u170619435_pharma2)
-- ============================================================

-- Reference Medicines (medicine intelligence layer - NOT live stock)
CREATE TABLE IF NOT EXISTS reference_medicines (
    id INT AUTO_INCREMENT PRIMARY KEY,
    medicine_name VARCHAR(255) NOT NULL,
    generic_name VARCHAR(255),
    strength VARCHAR(255),
    dosage_form VARCHAR(100),
    manufacturer VARCHAR(255),
    official_category VARCHAR(255),
    country VARCHAR(100) DEFAULT 'Ethiopia',
    barcode VARCHAR(255),
    aliases TEXT,
    image_url TEXT,
    ai_tags TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_ref_name (medicine_name),
    INDEX idx_ref_generic (generic_name),
    INDEX idx_ref_barcode (barcode),
    INDEX idx_ref_category (official_category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Multiple barcodes per reference medicine
CREATE TABLE IF NOT EXISTS reference_barcodes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    reference_medicine_id INT NOT NULL,
    barcode VARCHAR(255) NOT NULL,
    country VARCHAR(100),
    confidence_score DECIMAL(5,2) DEFAULT 100.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (reference_medicine_id) REFERENCES reference_medicines(id) ON DELETE CASCADE,
    INDEX idx_ref_bc_barcode (barcode)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Medicine aliases (trade names, local names, brand names)
CREATE TABLE IF NOT EXISTS medicine_aliases (
    id INT AUTO_INCREMENT PRIMARY KEY,
    reference_medicine_id INT NOT NULL,
    alias_name VARCHAR(255) NOT NULL,
    FOREIGN KEY (reference_medicine_id) REFERENCES reference_medicines(id) ON DELETE CASCADE,
    INDEX idx_alias_name (alias_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Pharmacy-specific operational categories (NOT forced from LIDE)
CREATE TABLE IF NOT EXISTS pharmacy_categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    color VARCHAR(50) DEFAULT '#3B82F6',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Physical bins (shelves, drawers, cabinets, refrigerators)
CREATE TABLE IF NOT EXISTS bins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    bin_code VARCHAR(100) NOT NULL UNIQUE,
    bin_name VARCHAR(255) NOT NULL,
    category_name VARCHAR(255),
    location_description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_bin_code (bin_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Medicine batches (actual stock — links reference medicine to a bin)
CREATE TABLE IF NOT EXISTS medicine_batches (
    id INT AUTO_INCREMENT PRIMARY KEY,
    reference_medicine_id INT,
    medicine_name VARCHAR(255) NOT NULL,
    generic_name VARCHAR(255),
    batch_number VARCHAR(255),
    expiry_date DATE,
    quantity INT DEFAULT 0,
    buy_price DECIMAL(10,2) DEFAULT 0.00,
    sell_price DECIMAL(10,2) DEFAULT 0.00,
    supplier VARCHAR(255),
    bin_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (reference_medicine_id) REFERENCES reference_medicines(id) ON DELETE SET NULL,
    FOREIGN KEY (bin_id) REFERENCES bins(id) ON DELETE SET NULL,
    INDEX idx_batch_expiry (expiry_date),
    INDEX idx_batch_bin (bin_id),
    INDEX idx_batch_ref (reference_medicine_id),
    INDEX idx_batch_name (medicine_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Stock movements — the digital bin card ledger
-- Every quantity change must create a movement record
CREATE TABLE IF NOT EXISTS stock_movements (
    id INT AUTO_INCREMENT PRIMARY KEY,
    batch_id INT NOT NULL,
    movement_type ENUM('purchase','sale','adjustment','expired','damaged','return','transfer') NOT NULL,
    quantity_change INT NOT NULL,
    balance_after INT NOT NULL,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (batch_id) REFERENCES medicine_batches(id) ON DELETE CASCADE,
    INDEX idx_movement_batch (batch_id),
    INDEX idx_movement_type (movement_type),
    INDEX idx_movement_date (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Inventory count sessions (physical bin audit)
CREATE TABLE IF NOT EXISTS count_sessions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    session_name VARCHAR(255),
    bin_id INT,
    status ENUM('open','completed','cancelled') DEFAULT 'open',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP NULL,
    FOREIGN KEY (bin_id) REFERENCES bins(id) ON DELETE SET NULL,
    INDEX idx_session_bin (bin_id),
    INDEX idx_session_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Items within a count session
CREATE TABLE IF NOT EXISTS count_session_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    session_id INT NOT NULL,
    batch_id INT NOT NULL,
    expected_qty INT NOT NULL,
    counted_qty INT DEFAULT NULL,
    FOREIGN KEY (session_id) REFERENCES count_sessions(id) ON DELETE CASCADE,
    FOREIGN KEY (batch_id) REFERENCES medicine_batches(id) ON DELETE CASCADE,
    INDEX idx_csi_session (session_id),
    INDEX idx_csi_batch (batch_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Default pharmacy categories
-- ============================================================
INSERT INTO pharmacy_categories (name, description, color) VALUES
('Pain Relief', 'Analgesics, antipyretics, anti-inflammatories', '#EF4444'),
('Antibiotics', 'Bacterial infection treatments', '#F59E0B'),
('Syrups & Liquids', 'Oral liquid formulations for all ages', '#10B981'),
('Injectables', 'Injections, infusions, IV preparations', '#6366F1'),
('Pediatrics', 'Medicines primarily for children', '#EC4899'),
('Fast Moving', 'High-turnover everyday medicines', '#14B8A6'),
('Chronic Disease', 'Diabetes, hypertension, cardiac, epilepsy', '#8B5CF6'),
('Antimalarials', 'Malaria treatment and prophylaxis', '#F97316'),
('Vitamins & Supplements', 'Vitamins, minerals, nutritional supplements', '#84CC16'),
('Dermatology', 'Skin creams, ointments, topical treatments', '#06B6D4'),
('Eye & Ear', 'Ophthalmic and otic preparations', '#64748B'),
('Respiratory', 'Asthma, COPD, cough and cold medicines', '#0EA5E9'),
('GI & Antacids', 'Stomach, ulcer, antacid medicines', '#78716C'),
('Antiparasitics', 'Dewormers, antiprotozoals, anthelmintics', '#15803D'),
('Cold Chain', 'Refrigerated medicines and vaccines', '#1D4ED8');

-- ============================================================
-- Default bins
-- ============================================================
INSERT INTO bins (bin_code, bin_name, category_name, location_description) VALUES
('A-01', 'Pain Relief Shelf', 'Pain Relief', 'Front shelf, top row, left side'),
('A-02', 'Antibiotics Cabinet', 'Antibiotics', 'Front shelf, top row, right side'),
('A-03', 'Syrups Rack', 'Syrups & Liquids', 'Middle shelf, liquid section'),
('B-01', 'Injectables Drawer', 'Injectables', 'Locked cabinet, bottom drawer'),
('B-02', 'Fast Moving Counter', 'Fast Moving', 'Counter display, front section'),
('B-03', 'Chronic Disease Shelf', 'Chronic Disease', 'Back shelf, middle row'),
('C-01', 'Antimalarials Box', 'Antimalarials', 'Middle shelf, right section'),
('C-02', 'Vitamins Corner', 'Vitamins & Supplements', 'Corner shelf, top'),
('C-03', 'GI Medicines Shelf', 'GI & Antacids', 'Back shelf, lower row'),
('D-01', 'Refrigerator', 'Cold Chain', 'Pharmacy refrigerator'),
('D-02', 'Pediatrics Shelf', 'Pediatrics', 'Lower shelf, child-safe section'),
('D-03', 'Respiratory Shelf', 'Respiratory', 'Middle shelf, left side');

-- ============================================================
-- LIDE Ethiopia Reference Medicines Seed Data
-- ============================================================

-- Analgesics / Antipyretics
INSERT INTO reference_medicines (medicine_name, generic_name, strength, dosage_form, official_category, country) VALUES
('Paracetamol Tablet', 'Paracetamol', '500mg', 'Tablet', 'Analgesics', 'Ethiopia'),
('Paracetamol Syrup', 'Paracetamol', '250mg/5ml', 'Syrup', 'Analgesics', 'Ethiopia'),
('Ibuprofen Tablet', 'Ibuprofen', '400mg', 'Tablet', 'Analgesics', 'Ethiopia'),
('Ibuprofen Suspension', 'Ibuprofen', '200mg/5ml', 'Suspension', 'Analgesics', 'Ethiopia'),
('Diclofenac Tablet', 'Diclofenac', '50mg', 'Tablet', 'Analgesics', 'Ethiopia'),
('Aspirin Tablet', 'Acetylsalicylic Acid', '300mg', 'Tablet', 'Analgesics', 'Ethiopia'),
('Tramadol Capsule', 'Tramadol HCl', '50mg', 'Capsule', 'Analgesics', 'Ethiopia'),
('Morphine Injection', 'Morphine Sulfate', '10mg/ml', 'Injection', 'Analgesics', 'Ethiopia'),
('Codeine Tablet', 'Codeine Phosphate', '30mg', 'Tablet', 'Analgesics', 'Ethiopia'),

-- Antibiotics
('Amoxicillin Capsule', 'Amoxicillin', '500mg', 'Capsule', 'Anti-infectives', 'Ethiopia'),
('Amoxicillin Suspension', 'Amoxicillin', '125mg/5ml', 'Suspension', 'Anti-infectives', 'Ethiopia'),
('Ampicillin Capsule', 'Ampicillin', '500mg', 'Capsule', 'Anti-infectives', 'Ethiopia'),
('Azithromycin Tablet', 'Azithromycin', '500mg', 'Tablet', 'Anti-infectives', 'Ethiopia'),
('Ciprofloxacin Tablet', 'Ciprofloxacin', '500mg', 'Tablet', 'Anti-infectives', 'Ethiopia'),
('Cotrimoxazole Tablet', 'Sulfamethoxazole+Trimethoprim', '480mg', 'Tablet', 'Anti-infectives', 'Ethiopia'),
('Doxycycline Capsule', 'Doxycycline', '100mg', 'Capsule', 'Anti-infectives', 'Ethiopia'),
('Erythromycin Tablet', 'Erythromycin', '500mg', 'Tablet', 'Anti-infectives', 'Ethiopia'),
('Metronidazole Tablet', 'Metronidazole', '400mg', 'Tablet', 'Anti-infectives', 'Ethiopia'),
('Metronidazole Infusion', 'Metronidazole', '500mg/100ml', 'Infusion', 'Anti-infectives', 'Ethiopia'),
('Ceftriaxone Injection', 'Ceftriaxone', '1g', 'Injection', 'Anti-infectives', 'Ethiopia'),
('Gentamicin Injection', 'Gentamicin', '80mg/2ml', 'Injection', 'Anti-infectives', 'Ethiopia'),
('Tetracycline Capsule', 'Tetracycline HCl', '250mg', 'Capsule', 'Anti-infectives', 'Ethiopia'),
('Cloxacillin Capsule', 'Cloxacillin', '500mg', 'Capsule', 'Anti-infectives', 'Ethiopia'),
('Benzylpenicillin Injection', 'Benzylpenicillin', '1MU', 'Injection', 'Anti-infectives', 'Ethiopia'),
('Chloramphenicol Capsule', 'Chloramphenicol', '250mg', 'Capsule', 'Anti-infectives', 'Ethiopia'),

-- Antimalarials
('Artemether+Lumefantrine Tablet', 'Artemether+Lumefantrine', '20mg/120mg', 'Tablet', 'Antimalarials', 'Ethiopia'),
('Quinine Tablet', 'Quinine Sulphate', '300mg', 'Tablet', 'Antimalarials', 'Ethiopia'),
('Chloroquine Tablet', 'Chloroquine Phosphate', '150mg', 'Tablet', 'Antimalarials', 'Ethiopia'),
('Artesunate Injection', 'Artesunate', '60mg', 'Injection', 'Antimalarials', 'Ethiopia'),

-- Antituberculosis
('Isoniazid Tablet', 'Isoniazid', '300mg', 'Tablet', 'Antituberculosis', 'Ethiopia'),
('Rifampicin Capsule', 'Rifampicin', '300mg', 'Capsule', 'Antituberculosis', 'Ethiopia'),
('Pyrazinamide Tablet', 'Pyrazinamide', '500mg', 'Tablet', 'Antituberculosis', 'Ethiopia'),
('Ethambutol Tablet', 'Ethambutol HCl', '400mg', 'Tablet', 'Antituberculosis', 'Ethiopia'),

-- Antifungals
('Fluconazole Capsule', 'Fluconazole', '150mg', 'Capsule', 'Antifungals', 'Ethiopia'),
('Griseofulvin Tablet', 'Griseofulvin', '500mg', 'Tablet', 'Antifungals', 'Ethiopia'),
('Clotrimazole Cream', 'Clotrimazole', '1%', 'Cream', 'Antifungals', 'Ethiopia'),
('Nystatin Suspension', 'Nystatin', '100,000 IU/ml', 'Suspension', 'Antifungals', 'Ethiopia'),

-- GI Medicines
('Omeprazole Capsule', 'Omeprazole', '20mg', 'Capsule', 'Gastrointestinal', 'Ethiopia'),
('Ranitidine Tablet', 'Ranitidine', '150mg', 'Tablet', 'Gastrointestinal', 'Ethiopia'),
('Metoclopramide Tablet', 'Metoclopramide', '10mg', 'Tablet', 'Gastrointestinal', 'Ethiopia'),
('ORS Sachet', 'Oral Rehydration Salts', '20.5g', 'Sachet', 'Gastrointestinal', 'Ethiopia'),
('Bisacodyl Tablet', 'Bisacodyl', '5mg', 'Tablet', 'Gastrointestinal', 'Ethiopia'),
('Antacid Tablet', 'Magnesium Hydroxide + Aluminium Hydroxide', '400mg/400mg', 'Tablet', 'Gastrointestinal', 'Ethiopia'),

-- Cardiovascular
('Atenolol Tablet', 'Atenolol', '50mg', 'Tablet', 'Cardiovascular', 'Ethiopia'),
('Amlodipine Tablet', 'Amlodipine', '5mg', 'Tablet', 'Cardiovascular', 'Ethiopia'),
('Enalapril Tablet', 'Enalapril Maleate', '5mg', 'Tablet', 'Cardiovascular', 'Ethiopia'),
('Hydrochlorothiazide Tablet', 'Hydrochlorothiazide', '25mg', 'Tablet', 'Cardiovascular', 'Ethiopia'),
('Methyldopa Tablet', 'Methyldopa', '250mg', 'Tablet', 'Cardiovascular', 'Ethiopia'),
('Nifedipine Capsule', 'Nifedipine', '10mg', 'Capsule', 'Cardiovascular', 'Ethiopia'),
('Propranolol Tablet', 'Propranolol HCl', '40mg', 'Tablet', 'Cardiovascular', 'Ethiopia'),
('Digoxin Tablet', 'Digoxin', '0.25mg', 'Tablet', 'Cardiovascular', 'Ethiopia'),
('Furosemide Tablet', 'Furosemide', '40mg', 'Tablet', 'Cardiovascular', 'Ethiopia'),
('Spironolactone Tablet', 'Spironolactone', '25mg', 'Tablet', 'Cardiovascular', 'Ethiopia'),

-- Respiratory
('Salbutamol Tablet', 'Salbutamol', '4mg', 'Tablet', 'Respiratory', 'Ethiopia'),
('Salbutamol Syrup', 'Salbutamol', '2mg/5ml', 'Syrup', 'Respiratory', 'Ethiopia'),
('Salbutamol Inhaler', 'Salbutamol', '100mcg/dose', 'Inhaler', 'Respiratory', 'Ethiopia'),
('Aminophylline Tablet', 'Aminophylline', '200mg', 'Tablet', 'Respiratory', 'Ethiopia'),
('Beclomethasone Inhaler', 'Beclomethasone', '50mcg/dose', 'Inhaler', 'Respiratory', 'Ethiopia'),
('Prednisolone Tablet', 'Prednisolone', '5mg', 'Tablet', 'Respiratory', 'Ethiopia'),

-- Endocrine / Diabetes
('Metformin Tablet', 'Metformin HCl', '500mg', 'Tablet', 'Endocrine', 'Ethiopia'),
('Glibenclamide Tablet', 'Glibenclamide', '5mg', 'Tablet', 'Endocrine', 'Ethiopia'),
('Insulin Regular Injection', 'Insulin Human Regular', '100IU/ml', 'Injection', 'Endocrine', 'Ethiopia'),
('Insulin NPH Injection', 'Insulin Human NPH', '100IU/ml', 'Injection', 'Endocrine', 'Ethiopia'),

-- CNS / Neurological
('Diazepam Tablet', 'Diazepam', '5mg', 'Tablet', 'CNS', 'Ethiopia'),
('Phenobarbitone Tablet', 'Phenobarbitone', '30mg', 'Tablet', 'CNS', 'Ethiopia'),
('Phenytoin Capsule', 'Phenytoin', '100mg', 'Capsule', 'CNS', 'Ethiopia'),
('Carbamazepine Tablet', 'Carbamazepine', '200mg', 'Tablet', 'CNS', 'Ethiopia'),
('Haloperidol Tablet', 'Haloperidol', '5mg', 'Tablet', 'CNS', 'Ethiopia'),
('Amitriptyline Tablet', 'Amitriptyline HCl', '25mg', 'Tablet', 'CNS', 'Ethiopia'),

-- Antihistamines
('Chlorpheniramine Tablet', 'Chlorpheniramine Maleate', '4mg', 'Tablet', 'Antihistamines', 'Ethiopia'),
('Promethazine Tablet', 'Promethazine HCl', '25mg', 'Tablet', 'Antihistamines', 'Ethiopia'),
('Cetirizine Tablet', 'Cetirizine HCl', '10mg', 'Tablet', 'Antihistamines', 'Ethiopia'),
('Loratadine Tablet', 'Loratadine', '10mg', 'Tablet', 'Antihistamines', 'Ethiopia'),

-- Antiparasitics
('Albendazole Tablet', 'Albendazole', '400mg', 'Tablet', 'Antiparasitics', 'Ethiopia'),
('Mebendazole Tablet', 'Mebendazole', '100mg', 'Tablet', 'Antiparasitics', 'Ethiopia'),
('Praziquantel Tablet', 'Praziquantel', '600mg', 'Tablet', 'Antiparasitics', 'Ethiopia'),
('Ivermectin Tablet', 'Ivermectin', '6mg', 'Tablet', 'Antiparasitics', 'Ethiopia'),

-- Vitamins & Supplements
('Vitamin A Capsule', 'Retinol', '200,000 IU', 'Capsule', 'Vitamins', 'Ethiopia'),
('Vitamin B Complex Tablet', 'Thiamine+Riboflavin+Niacinamide+Pyridoxine', '-', 'Tablet', 'Vitamins', 'Ethiopia'),
('Folic Acid Tablet', 'Folic Acid', '5mg', 'Tablet', 'Vitamins', 'Ethiopia'),
('Ferrous Sulphate Tablet', 'Ferrous Sulphate', '200mg', 'Tablet', 'Vitamins', 'Ethiopia'),
('Zinc Tablet', 'Zinc Sulphate', '20mg', 'Tablet', 'Vitamins', 'Ethiopia'),
('Vitamin C Tablet', 'Ascorbic Acid', '100mg', 'Tablet', 'Vitamins', 'Ethiopia'),

-- Dermatology
('Hydrocortisone Cream', 'Hydrocortisone', '1%', 'Cream', 'Dermatology', 'Ethiopia'),
('Gentian Violet Solution', 'Gentian Violet', '0.5%', 'Solution', 'Dermatology', 'Ethiopia'),
('Betamethasone Cream', 'Betamethasone Valerate', '0.1%', 'Cream', 'Dermatology', 'Ethiopia'),
('Calamine Lotion', 'Calamine', '15%', 'Lotion', 'Dermatology', 'Ethiopia'),
('Benzyl Benzoate Lotion', 'Benzyl Benzoate', '25%', 'Lotion', 'Dermatology', 'Ethiopia'),

-- Eye & Ear
('Tetracycline Eye Ointment', 'Tetracycline HCl', '1%', 'Eye Ointment', 'Ophthalmology', 'Ethiopia'),
('Chloramphenicol Eye Drops', 'Chloramphenicol', '0.5%', 'Eye Drops', 'Ophthalmology', 'Ethiopia'),
('Gentamicin Eye Drops', 'Gentamicin', '0.3%', 'Eye Drops', 'Ophthalmology', 'Ethiopia'),

-- Obstetrics / Reproductive
('Oxytocin Injection', 'Oxytocin', '10IU/ml', 'Injection', 'Obstetrics', 'Ethiopia'),
('Ergometrine Injection', 'Ergometrine Maleate', '0.5mg/ml', 'Injection', 'Obstetrics', 'Ethiopia'),
('Magnesium Sulphate Injection', 'Magnesium Sulphate', '50%', 'Injection', 'Obstetrics', 'Ethiopia'),
('Misoprostol Tablet', 'Misoprostol', '200mcg', 'Tablet', 'Obstetrics', 'Ethiopia');

-- ============================================================
-- Medicine Aliases for common medicines
-- ============================================================
INSERT INTO medicine_aliases (reference_medicine_id, alias_name)
SELECT id, 'Panadol' FROM reference_medicines WHERE medicine_name = 'Paracetamol Tablet'
UNION ALL
SELECT id, 'Acetaminophen' FROM reference_medicines WHERE medicine_name = 'Paracetamol Tablet'
UNION ALL
SELECT id, 'PCM' FROM reference_medicines WHERE medicine_name = 'Paracetamol Tablet'
UNION ALL
SELECT id, 'Brufen' FROM reference_medicines WHERE medicine_name = 'Ibuprofen Tablet'
UNION ALL
SELECT id, 'Nurofen' FROM reference_medicines WHERE medicine_name = 'Ibuprofen Tablet'
UNION ALL
SELECT id, 'Flagyl' FROM reference_medicines WHERE medicine_name = 'Metronidazole Tablet'
UNION ALL
SELECT id, 'Augmentin' FROM reference_medicines WHERE medicine_name = 'Amoxicillin Capsule'
UNION ALL
SELECT id, 'Amoxy' FROM reference_medicines WHERE medicine_name = 'Amoxicillin Capsule'
UNION ALL
SELECT id, 'Cipro' FROM reference_medicines WHERE medicine_name = 'Ciprofloxacin Tablet'
UNION ALL
SELECT id, 'Losec' FROM reference_medicines WHERE medicine_name = 'Omeprazole Capsule'
UNION ALL
SELECT id, 'Ventolin' FROM reference_medicines WHERE medicine_name = 'Salbutamol Inhaler'
UNION ALL
SELECT id, 'Glucophage' FROM reference_medicines WHERE medicine_name = 'Metformin Tablet'
UNION ALL
SELECT id, 'Valium' FROM reference_medicines WHERE medicine_name = 'Diazepam Tablet'
UNION ALL
SELECT id, 'Co-trimoxazole' FROM reference_medicines WHERE medicine_name = 'Cotrimoxazole Tablet'
UNION ALL
SELECT id, 'Bactrim' FROM reference_medicines WHERE medicine_name = 'Cotrimoxazole Tablet'
UNION ALL
SELECT id, 'Coartem' FROM reference_medicines WHERE medicine_name = 'Artemether+Lumefantrine Tablet';
