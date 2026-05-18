import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { reportsAPI, salesAPI } from '@/services/api';
import { Package, DollarSign, AlertTriangle, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Loading } from '@/components/ui/Loading';

export function Dashboard() {
  const [stats, setStats] = useState({
    total_medicines: 0,
    total_stock: 0,
    total_sales_today: 0,
    monthly_sales: 0,
    out_of_stock: 0,
    expiring_soon: 0,
    low_stock: 0,
  });
  const [recentSales, setRecentSales] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [statsRes, salesRes] = await Promise.all([
        reportsAPI.getDashboardStats(),
        salesAPI.getAll(),
      ]);
      
      // Ensure all numeric values have defaults
      const safeStats = {
        total_medicines: Number(statsRes.data?.total_medicines) || 0,
        total_stock: Number(statsRes.data?.total_stock) || 0,
        total_sales_today: Number(statsRes.data?.total_sales_today) || 0,
        monthly_sales: Number(statsRes.data?.monthly_sales) || 0,
        out_of_stock: Number(statsRes.data?.out_of_stock) || 0,
        expiring_soon: Number(statsRes.data?.expiring_soon) || 0,
        low_stock: Number(statsRes.data?.low_stock) || 0,
      };
      
      setStats(safeStats);
      setRecentSales(salesRes.data?.slice(0, 5) || []);
    } catch (error) {
      console.error('Error loading dashboard:', error);
      // Set default values on error
      setStats({
        total_medicines: 0,
        total_stock: 0,
        total_sales_today: 0,
        monthly_sales: 0,
        out_of_stock: 0,
        expiring_soon: 0,
        low_stock: 0,
      });
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: 'Total Medicines',
      value: stats.total_medicines,
      icon: Package,
      color: 'text-blue-600',
    },
    {
      title: 'Total Stock',
      value: stats.total_stock,
      icon: Package,
      color: 'text-green-600',
    },
    {
      title: 'Sales Today',
      value: `$${(stats.total_sales_today || 0).toFixed(2)}`,
      icon: DollarSign,
      color: 'text-purple-600',
    },
    {
      title: 'Monthly Sales',
      value: `$${(stats.monthly_sales || 0).toFixed(2)}`,
      icon: TrendingUp,
      color: 'text-orange-600',
    },
  ];

  const alertCards = [
    {
      title: 'Out of Stock',
      value: stats.out_of_stock,
      color: 'text-red-600',
    },
    {
      title: 'Low Stock',
      value: stats.low_stock,
      color: 'text-yellow-600',
    },
    {
      title: 'Expiring Soon',
      value: stats.expiring_soon,
      color: 'text-orange-600',
    },
  ];

  if (loading) {
    return <Loading text="Loading dashboard..." />;
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <h1 className="text-2xl sm:text-3xl font-bold">Dashboard</h1>

      <div className="grid gap-3 sm:gap-4 grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-3 sm:p-6">
                <CardTitle className="text-xs sm:text-sm font-medium">{stat.title}</CardTitle>
                <Icon className={`h-3 w-3 sm:h-4 sm:w-4 ${stat.color}`} />
              </CardHeader>
              <CardContent className="p-3 sm:p-6 pt-0">
                <div className="text-lg sm:text-2xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-3">
        {alertCards.map((alert) => (
          <Card key={alert.title} className="border-l-4 border-l-destructive">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-3 sm:p-6">
              <CardTitle className="text-xs sm:text-sm font-medium">{alert.title}</CardTitle>
              <AlertTriangle className={`h-3 w-3 sm:h-4 sm:w-4 ${alert.color}`} />
            </CardHeader>
            <CardContent className="p-3 sm:p-6 pt-0">
              <div className={`text-lg sm:text-2xl font-bold ${alert.color}`}>{alert.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="p-3 sm:p-6">
          <CardTitle className="text-base sm:text-lg">Recent Sales</CardTitle>
        </CardHeader>
        <CardContent className="p-3 sm:p-6 pt-0">
          <div className="space-y-4">
            {recentSales.length === 0 ? (
              <p className="text-muted-foreground text-sm">No sales yet</p>
            ) : (
              <div className="overflow-x-auto -mx-3 sm:mx-0">
                <table className="w-full min-w-[500px]">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-2 text-xs sm:text-sm">Medicine</th>
                      <th className="text-left p-2 text-xs sm:text-sm">Quantity</th>
                      <th className="text-left p-2 text-xs sm:text-sm">Total</th>
                      <th className="text-left p-2 text-xs sm:text-sm">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentSales.map((sale: any) => (
                      <tr key={sale.id} className="border-b">
                        <td className="p-2 text-xs sm:text-sm">{sale.medicine_name}</td>
                        <td className="p-2 text-xs sm:text-sm">{sale.quantity_sold}</td>
                        <td className="p-2 text-xs sm:text-sm">${sale.total_price}</td>
                        <td className="p-2 text-xs sm:text-sm">{new Date(sale.created_at).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
