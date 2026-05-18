export interface Medicine {
  id?: number;
  medicine_name: string;
  generic_name: string;
  category: string;
  batch_number: string;
  expiry_date: string;
  quantity: number;
  buy_price: number;
  sell_price: number;
  supplier: string;
  barcode: string;
  description: string;
  created_at?: string;
}

export interface Sale {
  id?: number;
  medicine_id: number;
  medicine_name: string;
  quantity_sold: number;
  unit_price: number;
  total_price: number;
  created_at?: string;
}

export interface DashboardStats {
  total_medicines: number;
  total_stock: number;
  total_sales_today: number;
  monthly_sales: number;
  out_of_stock: number;
  expiring_soon: number;
  low_stock: number;
}

// ── Reference Medicine (intelligence layer) ──────────────────
export interface ReferenceMedicine {
  id: number;
  medicine_name: string;
  generic_name: string;
  strength: string;
  dosage_form: string;
  manufacturer: string;
  official_category: string;
  country: string;
  barcode: string;
  aliases: string;
  ai_tags: string;
  alias_list?: string[];
  created_at?: string;
}

// ── Bin (physical shelf/cabinet/drawer) ──────────────────────
export interface Bin {
  id: number;
  bin_code: string;
  bin_name: string;
  category_name: string;
  location_description: string;
  batch_count: number;
  total_qty: number;
  expired_batches: number;
  expiring_soon: number;
  created_at?: string;
}

// ── Medicine Batch (actual stock, lives in a bin) ─────────────
export type ExpiryStatus = 'ok' | 'expiring_soon' | 'expired';

export interface MedicineBatch {
  id: number;
  reference_medicine_id: number | null;
  medicine_name: string;
  generic_name: string;
  batch_number: string;
  expiry_date: string;
  quantity: number;
  buy_price: number;
  sell_price: number;
  supplier: string;
  bin_id: number | null;
  bin_code?: string;
  bin_name?: string;
  official_category?: string;
  expiry_status: ExpiryStatus;
  created_at?: string;
}

// ── Stock Movement (digital bin card entry) ───────────────────
export type MovementType = 'purchase' | 'sale' | 'adjustment' | 'expired' | 'damaged' | 'return' | 'transfer';

export interface StockMovement {
  id: number;
  batch_id: number;
  medicine_name?: string;
  batch_number?: string;
  expiry_date?: string;
  movement_type: MovementType;
  quantity_change: number;
  balance_after: number;
  notes: string;
  created_at: string;
}

// ── Count Session ─────────────────────────────────────────────
export interface CountSession {
  id: number;
  session_name: string;
  bin_id: number;
  status: 'open' | 'completed' | 'cancelled';
  notes: string;
  created_at: string;
  completed_at: string | null;
  items?: CountSessionItem[];
}

export interface CountSessionItem {
  id: number;
  session_id: number;
  batch_id: number;
  medicine_name: string;
  batch_number: string;
  expiry_date: string;
  expected_qty: number;
  counted_qty: number | null;
  current_qty: number;
  discrepancy: number | null;
}

// ── Pharmacy Category ─────────────────────────────────────────
export interface PharmacyCategory {
  id: number;
  name: string;
  description: string;
  color: string;
}
