import { useEffect, useState, lazy, Suspense } from 'react';
import { useNavigate } from 'react-router-dom';
import { medicineAPI } from '@/services/api';
import type { Medicine } from '@/types/index';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Plus, Search, Edit, Trash2, Scan } from 'lucide-react';
import { Loading } from '@/components/ui/Loading';

// Lazy load the scanner to reduce initial bundle size
const BarcodeScanner = lazy(() => import('@/components/BarcodeScanner').then(module => ({ default: module.BarcodeScanner })));

export function Inventory() {
  const navigate = useNavigate();
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [filteredMedicines, setFilteredMedicines] = useState<Medicine[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [showScanner, setShowScanner] = useState(false);

  useEffect(() => {
    loadMedicines();
  }, []);

  useEffect(() => {
    filterMedicines();
  }, [searchTerm, medicines]);

  const loadMedicines = async () => {
    try {
      const response = await medicineAPI.getAll();
      console.log('API Response:', response);
      console.log('Response data:', response.data);
      console.log('Is array?', Array.isArray(response.data));
      
      const data = Array.isArray(response.data) ? response.data : [];
      setMedicines(data);
      setFilteredMedicines(data);
    } catch (error) {
      console.error('Error loading medicines:', error);
      setMedicines([]);
      setFilteredMedicines([]);
    } finally {
      setLoading(false);
    }
  };

  const filterMedicines = () => {
    if (!searchTerm) {
      setFilteredMedicines(medicines);
      return;
    }

    const filtered = medicines.filter((med) =>
      med.medicine_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      med.generic_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      med.barcode.includes(searchTerm) ||
      med.supplier.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredMedicines(filtered);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this medicine?')) return;

    try {
      await medicineAPI.delete(id);
      loadMedicines();
    } catch (error) {
      console.error('Error deleting medicine:', error);
    }
  };

  const handleBarcodeScanned = async (barcode: string) => {
    setShowScanner(false);
    setLoading(true);
    
    try {
      const response = await medicineAPI.findByBarcode(barcode);
      
      if (response.data.success && response.data.medicine) {
        // Medicine found - navigate to edit page
        navigate(`/inventory/edit/${response.data.medicine.id}`);
      } else {
        // Medicine not found - navigate to add page with barcode pre-filled
        navigate('/inventory/add', { state: { barcode } });
      }
    } catch (error: any) {
      if (error.response?.status === 404) {
        // Medicine not found - navigate to add page with barcode pre-filled
        navigate('/inventory/add', { state: { barcode } });
      } else {
        console.error('Error searching barcode:', error);
        alert('Error searching for medicine');
      }
    } finally {
      setLoading(false);
    }
  };

  const getStockStatus = (quantity: number) => {
    if (quantity === 0) return { text: 'Out of Stock', color: 'text-red-600 bg-red-50' };
    if (quantity <= 10) return { text: 'Low Stock', color: 'text-yellow-600 bg-yellow-50' };
    return { text: 'In Stock', color: 'text-green-600 bg-green-50' };
  };

  if (loading) {
    return <Loading text="Loading inventory..." />;
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {showScanner && (
        <Suspense fallback={<Loading text="Loading scanner..." />}>
          <BarcodeScanner
            onScanSuccess={handleBarcodeScanned}
            onClose={() => setShowScanner(false)}
          />
        </Suspense>
      )}
      
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h1 className="text-2xl sm:text-3xl font-bold">Inventory Management</h1>
        <div className="flex gap-2">
          <Button onClick={() => setShowScanner(true)} variant="outline" size="sm" className="flex-1 sm:flex-none">
            <Scan className="mr-2 h-4 w-4" />
            Scan Barcode
          </Button>
          <Button onClick={() => navigate('/inventory/add')} size="sm" className="flex-1 sm:flex-none">
            <Plus className="mr-2 h-4 w-4" />
            Add Medicine
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader className="p-3 sm:p-6">
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, generic, barcode..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 text-sm sm:text-base"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0 sm:p-6 sm:pt-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px]">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-2 sm:p-3 text-xs sm:text-sm">Medicine Name</th>
                  <th className="text-left p-2 sm:p-3 text-xs sm:text-sm">Generic Name</th>
                  <th className="text-left p-2 sm:p-3 text-xs sm:text-sm">Category</th>
                  <th className="text-left p-2 sm:p-3 text-xs sm:text-sm">Batch</th>
                  <th className="text-left p-2 sm:p-3 text-xs sm:text-sm">Quantity</th>
                  <th className="text-left p-2 sm:p-3 text-xs sm:text-sm">Status</th>
                  <th className="text-left p-2 sm:p-3 text-xs sm:text-sm">Expiry</th>
                  <th className="text-left p-2 sm:p-3 text-xs sm:text-sm">Price</th>
                  <th className="text-left p-2 sm:p-3 text-xs sm:text-sm">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredMedicines.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="text-center p-6 sm:p-8 text-muted-foreground text-sm">
                      No medicines found
                    </td>
                  </tr>
                ) : (
                  filteredMedicines.map((medicine) => {
                    const status = getStockStatus(medicine.quantity);
                    return (
                      <tr key={medicine.id} className="border-b hover:bg-muted/50">
                        <td className="p-2 sm:p-3 font-medium text-xs sm:text-sm">{medicine.medicine_name}</td>
                        <td className="p-2 sm:p-3 text-muted-foreground text-xs sm:text-sm">{medicine.generic_name}</td>
                        <td className="p-2 sm:p-3 text-xs sm:text-sm">{medicine.category}</td>
                        <td className="p-2 sm:p-3 text-xs sm:text-sm">{medicine.batch_number}</td>
                        <td className="p-2 sm:p-3 text-xs sm:text-sm">{medicine.quantity}</td>
                        <td className="p-2 sm:p-3">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${status.color}`}>
                            {status.text}
                          </span>
                        </td>
                        <td className="p-2 sm:p-3 text-xs sm:text-sm">{new Date(medicine.expiry_date).toLocaleDateString()}</td>
                        <td className="p-2 sm:p-3 text-xs sm:text-sm">${medicine.sell_price}</td>
                        <td className="p-2 sm:p-3">
                          <div className="flex gap-1 sm:gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => navigate(`/inventory/edit/${medicine.id}`)}
                              className="h-7 w-7 sm:h-8 sm:w-8 p-0"
                            >
                              <Edit className="h-3 w-3 sm:h-4 sm:w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleDelete(medicine.id!)}
                              className="h-7 w-7 sm:h-8 sm:w-8 p-0"
                            >
                              <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
