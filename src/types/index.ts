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
