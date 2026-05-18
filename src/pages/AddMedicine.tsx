import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { medicineAPI } from '@/services/api';
import type { Medicine } from '@/types/index';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { ArrowLeft } from 'lucide-react';
import { LoadingSpinner } from '@/components/ui/Loading';

export function AddMedicine() {
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState<Partial<Medicine>>({
    medicine_name: '',
    generic_name: '',
    category: '',
    batch_number: '',
    expiry_date: '',
    quantity: 0,
    buy_price: 0,
    sell_price: 0,
    supplier: '',
    barcode: '',
    description: '',
  });
  const [loading, setLoading] = useState(false);

  // Pre-fill barcode if coming from scanner
  useEffect(() => {
    if (location.state?.barcode) {
      const barcode = location.state.barcode;
      setFormData(prev => ({ ...prev, barcode }));
      
      // Try to fetch product info from external APIs
      fetchProductInfo(barcode);
    }
  }, [location.state]);

  const fetchProductInfo = async (barcode: string) => {
    try {
      setLoading(true);
      const response = await medicineAPI.lookupBarcode(barcode);
      
      if (response.data.success && response.data.product) {
        const product = response.data.product;
        
        // Auto-fill form with product data
        setFormData(prev => ({
          ...prev,
          medicine_name: product.name || prev.medicine_name,
          generic_name: product.brand || prev.generic_name,
          category: product.category || prev.category,
          description: product.description || prev.description,
          supplier: product.source || prev.supplier,
        }));
        
        alert(`Product found: ${product.name}\nSource: ${product.source}`);
      }
    } catch (error) {
      console.log('Product not found in external databases');
      // Not an error - just means we need to enter manually
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await medicineAPI.create(formData);
      navigate('/inventory');
    } catch (error) {
      console.error('Error adding medicine:', error);
      alert('Failed to add medicine');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: ['quantity', 'buy_price', 'sell_price'].includes(name) ? Number(value) : value,
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" onClick={() => navigate('/inventory')}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-3xl font-bold">Add New Medicine</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Medicine Information</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="medicine_name">Medicine Name *</Label>
                <Input
                  id="medicine_name"
                  name="medicine_name"
                  value={formData.medicine_name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="generic_name">Generic Name</Label>
                <Input
                  id="generic_name"
                  name="generic_name"
                  value={formData.generic_name}
                  onChange={handleChange}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Input
                  id="category"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="batch_number">Batch Number</Label>
                <Input
                  id="batch_number"
                  name="batch_number"
                  value={formData.batch_number}
                  onChange={handleChange}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="expiry_date">Expiry Date *</Label>
                <Input
                  id="expiry_date"
                  name="expiry_date"
                  type="date"
                  value={formData.expiry_date}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="quantity">Quantity *</Label>
                <Input
                  id="quantity"
                  name="quantity"
                  type="number"
                  value={formData.quantity}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="buy_price">Buy Price *</Label>
                <Input
                  id="buy_price"
                  name="buy_price"
                  type="number"
                  step="0.01"
                  value={formData.buy_price}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="sell_price">Sell Price *</Label>
                <Input
                  id="sell_price"
                  name="sell_price"
                  type="number"
                  step="0.01"
                  value={formData.sell_price}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="supplier">Supplier</Label>
                <Input
                  id="supplier"
                  name="supplier"
                  value={formData.supplier}
                  onChange={handleChange}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="barcode">Barcode</Label>
                <Input
                  id="barcode"
                  name="barcode"
                  value={formData.barcode}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              />
            </div>

            <div className="flex gap-4">
              <Button type="submit" disabled={loading}>
                {loading ? (
                  <>
                    <LoadingSpinner size="sm" className="mr-2" />
                    Adding...
                  </>
                ) : (
                  'Add Medicine'
                )}
              </Button>
              <Button type="button" variant="outline" onClick={() => navigate('/inventory')}>
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
