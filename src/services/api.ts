import axios from 'axios';

// Hostinger API URL
const API_BASE_URL = 'https://mintcream-goose-362621.hostingersite.com/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Medicine APIs
export const medicineAPI = {
  getAll: () => api.get('/inventory/get_all.php'),
  getOne: (id: number) => api.get(`/inventory/get_single.php?id=${id}`),
  findByBarcode: (barcode: string) => api.get(`/inventory/find_by_barcode.php?barcode=${encodeURIComponent(barcode)}`),
  lookupBarcode: (barcode: string) => api.get(`/inventory/lookup_barcode.php?barcode=${encodeURIComponent(barcode)}`),
  create: (data: any) => api.post('/inventory/create.php', data),
  update: (data: any) => api.post('/inventory/update.php', data),
  delete: (id: number) => api.post('/inventory/delete.php', { id }),
  bulkCreate: (data: any[]) => api.post('/inventory/bulk_create.php', { medicines: data }),
};

// Sales APIs
export const salesAPI = {
  create: (data: any) => api.post('/sales/create_sale.php', data),
  getAll: () => api.get('/sales/get_sales.php'),
  getToday: () => api.get('/sales/today_sales.php'),
};

// Reports APIs
export const reportsAPI = {
  getSalesReport: (params?: any) => api.get('/reports/sales_report.php', { params }),
  getLowStock: () => api.get('/reports/low_stock.php'),
  getExpired: () => api.get('/reports/expired.php'),
  getExpiringSoon: () => api.get('/reports/expiring_soon.php'),
  getDashboardStats: () => api.get('/reports/dashboard_stats.php'),
};

export default api;
