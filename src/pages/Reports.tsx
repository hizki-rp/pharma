import { useEffect, useState } from 'react';
import { salesAPI } from '@/services/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Loading } from '@/components/ui/Loading';

export function Reports() {
  const [sales, setSales] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSalesData();
  }, []);

  const loadSalesData = async () => {
    try {
      const response = await salesAPI.getAll();
      const data = Array.isArray(response.data) ? response.data : [];
      setSales(data);
    } catch (error) {
      console.error('Error loading sales:', error);
      setSales([]);
    } finally {
      setLoading(false);
    }
  };

  const getDailySales = () => {
    const dailyData: any = {};
    sales.forEach((sale: any) => {
      const date = new Date(sale.created_at).toLocaleDateString();
      if (!dailyData[date]) {
        dailyData[date] = 0;
      }
      dailyData[date] += parseFloat(sale.total_price);
    });

    return Object.entries(dailyData).map(([date, total]) => ({
      date,
      total: Number(total),
    }));
  };

  const getTopSellingMedicines = () => {
    const medicineData: any = {};
    sales.forEach((sale: any) => {
      if (!medicineData[sale.medicine_name]) {
        medicineData[sale.medicine_name] = 0;
      }
      medicineData[sale.medicine_name] += sale.quantity_sold;
    });

    return Object.entries(medicineData)
      .map(([name, quantity]) => ({ name, quantity }))
      .sort((a: any, b: any) => b.quantity - a.quantity)
      .slice(0, 10);
  };

  if (loading) {
    return <Loading text="Loading reports..." />;
  }

  const dailySales = getDailySales();
  const topMedicines = getTopSellingMedicines();

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Reports & Analytics</h1>

      <Card>
        <CardHeader>
          <CardTitle>Daily Sales Revenue</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={dailySales}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="total" stroke="#3b82f6" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Top Selling Medicines</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={topMedicines}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="quantity" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>All Sales</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-3">Date</th>
                  <th className="text-left p-3">Medicine</th>
                  <th className="text-left p-3">Quantity</th>
                  <th className="text-left p-3">Unit Price</th>
                  <th className="text-left p-3">Total</th>
                </tr>
              </thead>
              <tbody>
                {sales.map((sale: any) => (
                  <tr key={sale.id} className="border-b hover:bg-muted/50">
                    <td className="p-3">{new Date(sale.created_at).toLocaleString()}</td>
                    <td className="p-3">{sale.medicine_name}</td>
                    <td className="p-3">{sale.quantity_sold}</td>
                    <td className="p-3">${sale.unit_price}</td>
                    <td className="p-3 font-bold">${sale.total_price}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
