import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { reportsAPI } from '@/services/api';
import type { Medicine } from '@/types/index';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Calendar, Edit } from 'lucide-react';
import { Loading } from '@/components/ui/Loading';

export function ExpiryMonitor() {
  const navigate = useNavigate();
  const [expiredMedicines, setExpiredMedicines] = useState<Medicine[]>([]);
  const [expiringSoon, setExpiringSoon] = useState<Medicine[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadExpiryData();
  }, []);

  const loadExpiryData = async () => {
    try {
      const [expiredRes, expiringSoonRes] = await Promise.all([
        reportsAPI.getExpired(),
        reportsAPI.getExpiringSoon(),
      ]);
      const expired = Array.isArray(expiredRes.data) ? expiredRes.data : [];
      const expiring = Array.isArray(expiringSoonRes.data) ? expiringSoonRes.data : [];
      setExpiredMedicines(expired);
      setExpiringSoon(expiring);
    } catch (error) {
      console.error('Error loading expiry data:', error);
      setExpiredMedicines([]);
      setExpiringSoon([]);
    } finally {
      setLoading(false);
    }
  };

  const getExpiryStatus = (expiryDate: string) => {
    const today = new Date();
    const expiry = new Date(expiryDate);
    const daysUntilExpiry = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    if (daysUntilExpiry < 0) {
      return { text: 'Expired', color: 'bg-red-100 text-red-800', days: Math.abs(daysUntilExpiry) };
    } else if (daysUntilExpiry <= 30) {
      return { text: 'Expires Soon', color: 'bg-orange-100 text-orange-800', days: daysUntilExpiry };
    } else if (daysUntilExpiry <= 60) {
      return { text: 'Warning', color: 'bg-yellow-100 text-yellow-800', days: daysUntilExpiry };
    }
    return { text: 'Safe', color: 'bg-green-100 text-green-800', days: daysUntilExpiry };
  };

  if (loading) {
    return <Loading text="Loading expiry data..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Calendar className="h-8 w-8 text-orange-600" />
        <h1 className="text-3xl font-bold">Expiry Monitor</h1>
      </div>

      {expiredMedicines.length > 0 && (
        <Card className="border-l-4 border-l-red-500">
          <CardHeader>
            <CardTitle className="text-red-600">Expired Medicines</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-3">Medicine Name</th>
                    <th className="text-left p-3">Batch Number</th>
                    <th className="text-left p-3">Expiry Date</th>
                    <th className="text-left p-3">Days Expired</th>
                    <th className="text-left p-3">Quantity</th>
                    <th className="text-left p-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {expiredMedicines.map((medicine) => {
                    const status = getExpiryStatus(medicine.expiry_date);
                    return (
                      <tr key={medicine.id} className="border-b hover:bg-muted/50">
                        <td className="p-3 font-medium">{medicine.medicine_name}</td>
                        <td className="p-3">{medicine.batch_number}</td>
                        <td className="p-3">{new Date(medicine.expiry_date).toLocaleDateString()}</td>
                        <td className="p-3 text-red-600 font-bold">{status.days} days ago</td>
                        <td className="p-3">{medicine.quantity}</td>
                        <td className="p-3">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => navigate(`/inventory/edit/${medicine.id}`)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="border-l-4 border-l-yellow-500">
        <CardHeader>
          <CardTitle className="text-yellow-600">Expiring Soon (Next 60 Days)</CardTitle>
        </CardHeader>
        <CardContent>
          {expiringSoon.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No medicines expiring soon
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-3">Medicine Name</th>
                    <th className="text-left p-3">Generic Name</th>
                    <th className="text-left p-3">Batch Number</th>
                    <th className="text-left p-3">Expiry Date</th>
                    <th className="text-left p-3">Days Until Expiry</th>
                    <th className="text-left p-3">Status</th>
                    <th className="text-left p-3">Quantity</th>
                    <th className="text-left p-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {expiringSoon.map((medicine) => {
                    const status = getExpiryStatus(medicine.expiry_date);
                    return (
                      <tr key={medicine.id} className="border-b hover:bg-muted/50">
                        <td className="p-3 font-medium">{medicine.medicine_name}</td>
                        <td className="p-3 text-muted-foreground">{medicine.generic_name}</td>
                        <td className="p-3">{medicine.batch_number}</td>
                        <td className="p-3">{new Date(medicine.expiry_date).toLocaleDateString()}</td>
                        <td className="p-3 font-bold">{status.days} days</td>
                        <td className="p-3">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${status.color}`}>
                            {status.text}
                          </span>
                        </td>
                        <td className="p-3">{medicine.quantity}</td>
                        <td className="p-3">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => navigate(`/inventory/edit/${medicine.id}`)}
                          >
                            <Edit className="h-4 w-4" />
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
