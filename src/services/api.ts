import axios from 'axios';

const API_BASE_URL = 'https://mintcream-goose-362621.hostingersite.com/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// ── Legacy Inventory APIs ─────────────────────────────────────
export const medicineAPI = {
  getAll:         ()              => api.get('/inventory/get_all.php'),
  getOne:         (id: number)    => api.get(`/inventory/get_single.php?id=${id}`),
  findByBarcode:  (b: string)     => api.get(`/inventory/find_by_barcode.php?barcode=${encodeURIComponent(b)}`),
  lookupBarcode:  (b: string)     => api.get(`/inventory/lookup_barcode.php?barcode=${encodeURIComponent(b)}`),
  create:         (data: any)     => api.post('/inventory/create.php', data),
  update:         (data: any)     => api.post('/inventory/update.php', data),
  delete:         (id: number)    => api.post('/inventory/delete.php', { id }),
  bulkCreate:     (data: any[])   => api.post('/inventory/bulk_create.php', { medicines: data }),
};

// ── Sales APIs ────────────────────────────────────────────────
export const salesAPI = {
  create:   (data: any) => api.post('/sales/create_sale.php', data),
  getAll:   ()          => api.get('/sales/get_sales.php'),
  getToday: ()          => api.get('/sales/today_sales.php'),
};

// ── Reports APIs ──────────────────────────────────────────────
export const reportsAPI = {
  getSalesReport:  (params?: any) => api.get('/reports/sales_report.php', { params }),
  getLowStock:     ()             => api.get('/reports/low_stock.php'),
  getExpired:      ()             => api.get('/reports/expired.php'),
  getExpiringSoon: ()             => api.get('/reports/expiring_soon.php'),
  getDashboardStats: ()           => api.get('/reports/dashboard_stats.php'),
};

// ── Reference Medicine APIs ───────────────────────────────────
export const referenceAPI = {
  search:      (q: string)     => api.get(`/reference/search.php?q=${encodeURIComponent(q)}`),
  barcode:     (b: string)     => api.get(`/reference/barcode.php?barcode=${encodeURIComponent(b)}`),
  suggestions: ()              => api.get('/reference/suggestions.php'),
  getAll:      (params?: any)  => api.get('/reference/get_all.php', { params }),
  create:      (data: any)     => api.post('/reference/create.php', data),
};

// ── Bins APIs ─────────────────────────────────────────────────
export const binsAPI = {
  getAll:    ()           => api.get('/bins/get_all.php'),
  getOne:    (id: number) => api.get(`/bins/get_single.php?id=${id}`),
  create:    (data: any)  => api.post('/bins/create.php', data),
  update:    (data: any)  => api.post('/bins/update.php', data),
  delete:    (id: number) => api.post('/bins/delete.php', { id }),
};

// ── Batches APIs ──────────────────────────────────────────────
export const batchesAPI = {
  getAll:      (params?: any)  => api.get('/batches/get_all.php', { params }),
  getByBin:    (binId: number) => api.get(`/batches/get_by_bin.php?bin_id=${binId}`),
  create:      (data: any)     => api.post('/batches/create.php', data),
  update:      (data: any)     => api.post('/batches/update.php', data),
};

// ── Stock Movement APIs ───────────────────────────────────────
export const movementsAPI = {
  create:      (data: any)      => api.post('/movements/create.php', data),
  getByBatch:  (batchId: number) => api.get(`/movements/get_by_batch.php?batch_id=${batchId}`),
  getByBin:    (binId: number)   => api.get(`/movements/get_by_bin.php?bin_id=${binId}`),
};

// ── Count Session APIs ────────────────────────────────────────
export const countAPI = {
  createSession:   (data: any)      => api.post('/count/create_session.php', data),
  getSession:      (id: number)     => api.get(`/count/get_session.php?id=${id}`),
  getOpenByBin:    (binId: number)  => api.get(`/count/get_session.php?bin_id=${binId}`),
  updateCount:     (data: any)      => api.post('/count/update_count.php', data),
  completeSession: (data: any)      => api.post('/count/complete_session.php', data),
};

export default api;
