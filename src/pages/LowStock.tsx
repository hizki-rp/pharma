import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { reportsAPI } from '@/services/api';
import type { Medicine } from '@/types/index';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { AlertTriangle, Edit } from 'lucide-react';
import { Loading } from '@/components/ui/Loading';

export function LowStock() {
  const navigate = useNavigate();
  const [lowStockMedicines, setLowStockMedicines] = useState<Medicine[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLowStock();
  }, []);

  const loadLowStock = async () => {
    try {
      const response = await reportsAPI.getLowStock();
      const data = Array.isArray(response.data) ? response.data : [];
      setLowStockMedicines(data);
    } catch (error) {
      console.error('Error loading low stock:', error);
      setLowStockMedicines([]);
    } finally {
      setLoading(false);
    }
  };

  const getStockLevel = (quantity: number) => {
    if (quantity === 0) return { text: 'Out of Stock', color: 'bg-red-100 text-red-800' };
    if (quantity <= 5) return { text: 'Critical', color: 'bg-red-100 text-red-800' };
    if (quantity <= 10) return { text: 'Low', color: 'bg-yellow-100 text-yellow-800' };
    return { text: 'Normal', color: 'bg-green-100 text-green-800' };
  };

  if (loading) {
    return <Loading text="Loading low stock items..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <AlertTriangle className="h-8 w-8 text-yellow-600" />
        <h1 className="text-3xl font-bold">Low Stock Alerts</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Medicines Requiring Attention</CardTitle>
        </CardHeader>
        <CardContent>
          {lowStockMedicines.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No low stock items found
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-3">Medicine Name</th>
                    <th className="text-left p-3">Generic Name</th>
                    <th className="text-left p-3">Category</th>
                    <th className="text-left p-3">Current Stock</th>
                    <th className="text-left p-3">Status</th>
                    <th className="text-left p-3">Supplier</th>
                    <th className="text-left p-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {lowStockMedicines.map((medicine) => {
                    const status = getStockLevel(medicine.quantity);
                    return (
                      <tr key={medicine.id} className="border-b hover:bg-muted/50">
                        <td className="p-3 font-medium">{medicine.medicine_name}</td>
                        <td className="p-3 text-muted-foreground">{medicine.generic_name}</td>
                        <td className="p-3">{medicine.category}</td>
                        <td className="p-3">
                          <span className="font-bold">{medicine.quantity}</span>
                        </td>
                        <td className="p-3">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${status.color}`}>
                            {status.text}
                          </span>
                        </td>
                        <td className="p-3">{medicine.supplier}</td>
                        <td className="p-3">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => navigate(`/inventory/edit/${medicine.id}`)}
                          >
                            <Edit className="h-4 w-4 mr-1" />
                            Restock
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
