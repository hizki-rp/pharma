import { useState, useEffect } from 'react';
import { medicineAPI, salesAPI } from '@/services/api';
import type { Medicine } from '@/types/index';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Search, ShoppingCart, DollarSign, Plus, Trash2, X, Scan } from 'lucide-react';
import { LoadingSpinner, Loading } from '@/components/ui/Loading';
import { BarcodeScanner } from '@/components/BarcodeScanner';

interface Sale {
  id: number;
  medicine_name: string;
  quantity_sold: number;
  unit_price: number;
  total_price: number;
  customer_name?: string;
  created_at: string;
}

interface CartItem {
  medicine: Medicine;
  quantity: number;
}

export function Sales() {
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [filteredMedicines, setFilteredMedicines] = useState<Medicine[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMedicine, setSelectedMedicine] = useState<Medicine | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [customerName, setCustomerName] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [todaySales, setTodaySales] = useState<Sale[]>([]);
  const [todayTotal, setTodayTotal] = useState(0);
  const [showScanner, setShowScanner] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (searchTerm.trim()) {
      const filtered = medicines.filter((med) =>
        med.medicine_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        med.generic_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        med.barcode.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredMedicines(filtered);
    } else {
      setFilteredMedicines([]);
    }
  }, [searchTerm, medicines]);

  const loadData = async () => {
    setPageLoading(true);
    try {
      await Promise.all([loadMedicines(), loadTodaySales()]);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setPageLoading(false);
    }
  };

  const loadMedicines = async () => {
    try {
      const response = await medicineAPI.getAll();
      const data = Array.isArray(response.data) 
        ? response.data
            .filter((m: Medicine) => Number(m.quantity) > 0)
            .map((m: Medicine) => ({
              ...m,
              quantity: Number(m.quantity),
              buy_price: Number(m.buy_price),
              sell_price: Number(m.sell_price),
            }))
        : [];
      setMedicines(data);
    } catch (error) {
      console.error('Error loading medicines:', error);
      setMedicines([]);
    }
  };

  const loadTodaySales = async () => {
    try {
      const response = await salesAPI.getToday();
      const sales = Array.isArray(response.data) ? response.data : [];
      setTodaySales(sales);
      
      const total = sales.reduce((sum: number, sale: Sale) => sum + Number(sale.total_price), 0);
      setTodayTotal(total);
    } catch (error) {
      console.error('Error loading today sales:', error);
      setTodaySales([]);
      setTodayTotal(0);
    }
  };

  const handleSelectMedicine = (medicine: Medicine) => {
    setSelectedMedicine(medicine);
    setSearchTerm(medicine.medicine_name);
    setFilteredMedicines([]);
    setQuantity(1);
  };

  const calculateTotal = () => {
    if (!selectedMedicine) return 0;
    return Number(selectedMedicine.sell_price) * Number(quantity);
  };

  const calculateCartTotal = () => {
    return cart.reduce((total, item) => {
      return total + (Number(item.medicine.sell_price) * item.quantity);
    }, 0);
  };

  const addToCart = () => {
    if (!selectedMedicine || quantity <= 0) {
      alert('Please select a medicine and enter quantity');
      return;
    }

    if (Number(quantity) > Number(selectedMedicine.quantity)) {
      alert('Insufficient stock available');
      return;
    }

    // Check if medicine already in cart
    const existingIndex = cart.findIndex(item => item.medicine.id === selectedMedicine.id);
    
    if (existingIndex >= 0) {
      // Update quantity
      const newCart = [...cart];
      const newQuantity = newCart[existingIndex].quantity + Number(quantity);
      
      if (newQuantity > Number(selectedMedicine.quantity)) {
        alert('Total quantity exceeds available stock');
        return;
      }
      
      newCart[existingIndex].quantity = newQuantity;
      setCart(newCart);
    } else {
      // Add new item
      setCart([...cart, { medicine: selectedMedicine, quantity: Number(quantity) }]);
    }

    // Reset selection
    setSelectedMedicine(null);
    setSearchTerm('');
    setQuantity(1);
  };

  const removeFromCart = (medicineId: number) => {
    setCart(cart.filter(item => item.medicine.id !== medicineId));
  };

  const updateCartQuantity = (medicineId: number, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeFromCart(medicineId);
      return;
    }

    const item = cart.find(item => item.medicine.id === medicineId);
    if (item && newQuantity > Number(item.medicine.quantity)) {
      alert('Quantity exceeds available stock');
      return;
    }

    setCart(cart.map(item => 
      item.medicine.id === medicineId 
        ? { ...item, quantity: newQuantity }
        : item
    ));
  };

  const clearCart = () => {
    setCart([]);
    setCustomerName('');
  };

  const handleBarcodeScanned = async (barcode: string) => {
    setShowScanner(false);
    
    try {
      const response = await medicineAPI.findByBarcode(barcode);
      
      if (response.data.success && response.data.medicine) {
        const medicine = response.data.medicine;
        
        // Check if medicine has stock
        if (medicine.quantity <= 0) {
          alert('This medicine is out of stock');
          return;
        }
        
        // Check if already in cart
        const existingIndex = cart.findIndex(item => item.medicine.id === medicine.id);
        
        if (existingIndex >= 0) {
          // Increase quantity
          const newCart = [...cart];
          const newQuantity = newCart[existingIndex].quantity + 1;
          
          if (newQuantity > medicine.quantity) {
            alert('Cannot add more. Stock limit reached.');
            return;
          }
          
          newCart[existingIndex].quantity = newQuantity;
          setCart(newCart);
        } else {
          // Add to cart
          setCart([...cart, { medicine, quantity: 1 }]);
        }
        
        // Vibrate on success
        if (navigator.vibrate) {
          navigator.vibrate([100, 50, 100]);
        }
      } else {
        alert('Medicine not found in inventory');
      }
    } catch (error: any) {
      if (error.response?.status === 404) {
        alert('Medicine not found in inventory');
      } else {
        console.error('Error searching barcode:', error);
        alert('Error searching for medicine');
      }
    }
  };

  const handleSale = async () => {
    if (cart.length === 0) {
      alert('Cart is empty. Please add medicines to cart.');
      return;
    }

    setLoading(true);
    try {
      // Process each item in cart
      const salePromises = cart.map(item => {
        const saleData: any = {
          medicine_id: item.medicine.id,
          medicine_name: item.medicine.medicine_name,
          quantity_sold: item.quantity,
          unit_price: Number(item.medicine.sell_price),
          total_price: Number(item.medicine.sell_price) * item.quantity,
        };

        // Add customer name if provided
        if (customerName.trim()) {
          saleData.customer_name = customerName.trim();
        }

        return salesAPI.create(saleData);
      });

      const responses = await Promise.all(salePromises);
      
      // Check if all sales succeeded
      const allSuccess = responses.every(res => res.data.success);
      
      if (allSuccess) {
        alert(`Sale completed successfully! ${cart.length} item(s) sold.`);
        clearCart();
        await loadData();
      } else {
        alert('Some items failed to process. Please check and try again.');
      }
    } catch (error: any) {
      console.error('Error creating sale:', error);
      alert(error.response?.data?.message || 'Failed to complete sale');
    } finally {
      setLoading(false);
    }
  };

  if (pageLoading) {
    return <Loading text="Loading sales..." />;
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {showScanner && (
        <BarcodeScanner
          onScanSuccess={handleBarcodeScanned}
          onClose={() => setShowScanner(false)}
        />
      )}
      
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h1 className="text-2xl sm:text-3xl font-bold">Sales</h1>
        <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-sm sm:text-base">
          <Button onClick={() => setShowScanner(true)} variant="outline" size="sm">
            <Scan className="mr-2 h-4 w-4" />
            Scan
          </Button>
          <div className="flex items-center gap-2 font-semibold">
            <ShoppingCart className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600" />
            <span>Cart: {cart.length}</span>
          </div>
          <div className="flex items-center gap-2 font-semibold">
            <DollarSign className="h-4 w-4 sm:h-5 sm:w-5 text-green-600" />
            <span>Today: ${todayTotal.toFixed(2)}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Medicine Selection */}
        <Card className="lg:col-span-1">
          <CardHeader className="p-3 sm:p-6">
            <CardTitle className="text-base sm:text-lg">Select Medicine</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 sm:space-y-4 p-3 sm:p-6 pt-0">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search medicine..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 text-sm sm:text-base"
              />
            </div>

            {filteredMedicines.length > 0 && (
              <div className="border rounded-lg max-h-48 sm:max-h-60 overflow-y-auto">
                {filteredMedicines.map((medicine) => (
                  <div
                    key={medicine.id}
                    onClick={() => handleSelectMedicine(medicine)}
                    className="p-2 sm:p-3 hover:bg-accent cursor-pointer border-b last:border-b-0"
                  >
                    <div className="font-medium text-sm sm:text-base">{medicine.medicine_name}</div>
                    <div className="text-xs sm:text-sm text-muted-foreground">
                      Stock: {medicine.quantity} | ${(Number(medicine.sell_price) || 0).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {searchTerm && filteredMedicines.length === 0 && (
              <div className="text-center text-muted-foreground py-4 text-xs sm:text-sm">
                No medicines found
              </div>
            )}

            {selectedMedicine && (
              <div className="border rounded-lg p-3 sm:p-4 bg-accent/50 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-sm sm:text-base">{selectedMedicine.medicine_name}</h3>
                    <p className="text-xs sm:text-sm text-muted-foreground">{selectedMedicine.generic_name}</p>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setSelectedMedicine(null);
                      setSearchTerm('');
                      setQuantity(1);
                    }}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                
                <div className="space-y-2 text-xs sm:text-sm">
                  <div className="flex justify-between">
                    <span>Stock:</span>
                    <span className="font-medium">{selectedMedicine.quantity}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Price:</span>
                    <span className="font-medium">${(Number(selectedMedicine.sell_price) || 0).toFixed(2)}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="qty" className="text-xs sm:text-sm">Quantity</Label>
                  <Input
                    id="qty"
                    type="number"
                    min="1"
                    max={selectedMedicine.quantity}
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
                    className="text-sm sm:text-base"
                  />
                </div>

                <Button onClick={addToCart} className="w-full" size="sm">
                  <Plus className="mr-2 h-4 w-4" />
                  Add to Cart
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Shopping Cart */}
        <Card className="lg:col-span-2">
          <CardHeader className="p-3 sm:p-6">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base sm:text-lg">Shopping Cart</CardTitle>
              {cart.length > 0 && (
                <Button variant="outline" size="sm" onClick={clearCart} className="text-xs sm:text-sm">
                  <Trash2 className="mr-1 sm:mr-2 h-3 w-3 sm:h-4 sm:w-4" />
                  <span className="hidden sm:inline">Clear Cart</span>
                  <span className="sm:hidden">Clear</span>
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-3 sm:space-y-4 p-3 sm:p-6 pt-0">
            {cart.length === 0 ? (
              <div className="text-center text-muted-foreground py-8 sm:py-12">
                <ShoppingCart className="h-10 w-10 sm:h-12 sm:w-12 mx-auto mb-3 opacity-50" />
                <p className="text-sm sm:text-base">Cart is empty</p>
                <p className="text-xs sm:text-sm">Search and add medicines to cart</p>
              </div>
            ) : (
              <>
                <div className="space-y-2 max-h-48 sm:max-h-64 overflow-y-auto">
                  {cart.map((item) => (
                    <div key={item.medicine.id} className="border rounded-lg p-2 sm:p-3 flex items-center gap-2 sm:gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm sm:text-base truncate">{item.medicine.medicine_name}</div>
                        <div className="text-xs sm:text-sm text-muted-foreground">
                          ${(Number(item.medicine.sell_price) || 0).toFixed(2)} × {item.quantity} = ${((Number(item.medicine.sell_price) || 0) * item.quantity).toFixed(2)}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 sm:gap-2">
                        <Input
                          type="number"
                          min="1"
                          max={item.medicine.quantity}
                          value={item.quantity}
                          onChange={(e) => updateCartQuantity(item.medicine.id!, Number(e.target.value))}
                          className="w-14 sm:w-20 text-sm"
                        />
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => removeFromCart(item.medicine.id!)}
                        >
                          <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-t pt-3 sm:pt-4 space-y-3">
                  <div className="space-y-2">
                    <Label htmlFor="customerName" className="text-xs sm:text-sm">Customer Name (Optional)</Label>
                    <Input
                      id="customerName"
                      type="text"
                      placeholder="Enter customer name..."
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="text-sm sm:text-base"
                    />
                  </div>

                  <div className="flex justify-between items-center text-base sm:text-lg font-bold">
                    <span>Total Amount:</span>
                    <span className="text-xl sm:text-2xl text-green-600">${calculateCartTotal().toFixed(2)}</span>
                  </div>

                  <Button
                    onClick={handleSale}
                    disabled={loading || cart.length === 0}
                    className="w-full"
                    size="lg"
                  >
                    {loading ? (
                      <>
                        <LoadingSpinner size="sm" className="mr-2" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <ShoppingCart className="mr-2 h-4 w-4 sm:h-5 sm:w-5" />
                        <span className="text-sm sm:text-base">Complete Sale ({cart.length} item{cart.length !== 1 ? 's' : ''})</span>
                      </>
                    )}
                  </Button>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="p-3 sm:p-6">
          <CardTitle className="text-base sm:text-lg">Today's Sales</CardTitle>
        </CardHeader>
        <CardContent className="p-3 sm:p-6 pt-0">
          {todaySales.length === 0 ? (
            <div className="text-center text-muted-foreground py-6 sm:py-8 text-sm">
              No sales recorded today
            </div>
          ) : (
            <div className="overflow-x-auto -mx-3 sm:mx-0">
              <table className="w-full min-w-[600px]">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-2 sm:p-3 text-xs sm:text-sm">Medicine</th>
                    <th className="text-left p-2 sm:p-3 text-xs sm:text-sm">Customer</th>
                    <th className="text-left p-2 sm:p-3 text-xs sm:text-sm">Qty</th>
                    <th className="text-left p-2 sm:p-3 text-xs sm:text-sm">Unit Price</th>
                    <th className="text-left p-2 sm:p-3 text-xs sm:text-sm">Total</th>
                    <th className="text-left p-2 sm:p-3 text-xs sm:text-sm">Time</th>
                  </tr>
                </thead>
                <tbody>
                  {todaySales.map((sale) => (
                    <tr key={sale.id} className="border-b hover:bg-muted/50">
                      <td className="p-2 sm:p-3 font-medium text-xs sm:text-sm">{sale.medicine_name}</td>
                      <td className="p-2 sm:p-3 text-muted-foreground text-xs sm:text-sm">
                        {sale.customer_name || <span className="italic">Walk-in</span>}
                      </td>
                      <td className="p-2 sm:p-3 text-xs sm:text-sm">{sale.quantity_sold}</td>
                      <td className="p-2 sm:p-3 text-xs sm:text-sm">${Number(sale.unit_price).toFixed(2)}</td>
                      <td className="p-2 sm:p-3 font-semibold text-xs sm:text-sm">${Number(sale.total_price).toFixed(2)}</td>
                      <td className="p-2 sm:p-3 text-muted-foreground text-xs sm:text-sm">
                        {new Date(sale.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 font-bold">
                    <td colSpan={4} className="p-2 sm:p-3 text-right text-xs sm:text-sm">Total:</td>
                    <td className="p-2 sm:p-3 text-green-600 text-xs sm:text-sm">${todayTotal.toFixed(2)}</td>
                    <td></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
