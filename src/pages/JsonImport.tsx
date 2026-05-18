import { useState, useEffect, useRef } from 'react';
import { medicineAPI } from '@/services/api';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Upload, FileJson, Scan } from 'lucide-react';
import { LoadingSpinner } from '@/components/ui/Loading';
import { BarcodeScanner } from '@/components/BarcodeScanner';

export function JsonImport() {
  const [jsonInput, setJsonInput] = useState('');
  const [preview, setPreview] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [scanningForImport, setScanningForImport] = useState(false);
  
  // Abort controller for API requests
  const abortControllerRef = useRef<AbortController | null>(null);

  // Sync JSON input with preview (only when preview changes from user action)
  useEffect(() => {
    if (preview.length > 0 && !scanningForImport) {
      setJsonInput(JSON.stringify(preview, null, 2));
    } else if (preview.length === 0) {
      setJsonInput('');
    }
  }, [preview, scanningForImport]);

  const handleJsonParse = () => {
    try {
      const parsed = JSON.parse(jsonInput);
      const medicines = Array.isArray(parsed) ? parsed : [parsed];
      setPreview(medicines);
    } catch (error) {
      alert('Invalid JSON format');
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        const medicines = Array.isArray(parsed) ? parsed : [parsed];
        setJsonInput(JSON.stringify(medicines, null, 2));
        setPreview(medicines);
      } catch (error) {
        alert('Invalid JSON file');
      }
    };
    reader.readAsText(file);
  };

  const handleImport = async () => {
    if (preview.length === 0) {
      alert('No medicines to import');
      return;
    }

    setLoading(true);
    try {
      await medicineAPI.bulkCreate(preview);
      alert(`Successfully imported ${preview.length} medicines!`);
      setJsonInput('');
      setPreview([]);
    } catch (error) {
      console.error('Error importing medicines:', error);
      alert('Failed to import medicines');
    } finally {
      setLoading(false);
    }
  };

  const handleBarcodeScanned = async (barcode: string) => {
    // Scanner already closed by BarcodeScanner component
    setScanningForImport(true);
    
    // Abort any pending requests
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();
    
    try {
      // Check for duplicate in preview
      const existsInPreview = preview.some(item => item.barcode === barcode);
      if (existsInPreview) {
        alert(`Barcode ${barcode} already in preview!`);
        setScanningForImport(false);
        return;
      }
      
      // Check if medicine exists in inventory
      try {
        const inventoryResponse = await medicineAPI.findByBarcode(barcode);
        
        if (inventoryResponse.data.success) {
          alert('This medicine already exists in inventory!');
          setScanningForImport(false);
          return;
        }
      } catch (error: any) {
        // Medicine not in inventory, continue
        if (error.name === 'CanceledError') {
          return;
        }
      }
      
      // Create base medicine object
      let newMedicine = {
        medicine_name: '',
        generic_name: '',
        category: '',
        batch_number: '',
        expiry_date: '',
        quantity: 0,
        buy_price: 0,
        sell_price: 0,
        supplier: '',
        barcode: barcode,
        description: ''
      };
      
      // Try to lookup product info
      try {
        const response = await medicineAPI.lookupBarcode(barcode);
        
        if (response.data.success && response.data.product) {
          const product = response.data.product;
          
          newMedicine = {
            ...newMedicine,
            medicine_name: product.name || 'Unknown Product',
            generic_name: product.brand || '',
            category: product.category || 'General',
            supplier: product.source || '',
            description: product.description || ''
          };
          
          alert(`✓ Product found: ${product.name}\nSource: ${product.source}\n\nAdded to preview.`);
        } else {
          alert(`Barcode: ${barcode}\n\nProduct not found in databases.\nAdded to preview - please fill details.`);
        }
      } catch (error: any) {
        if (error.name === 'CanceledError') {
          return;
        }
        console.error('Lookup error:', error);
        alert(`Barcode: ${barcode}\n\nAdded to preview - please fill details.`);
      }
      
      // Add to preview
      setPreview(prev => [...prev, newMedicine]);
      
    } finally {
      setScanningForImport(false);
      abortControllerRef.current = null;
    }
  };

  const removeFromPreview = (index: number) => {
    const updated = preview.filter((_, i) => i !== index);
    setPreview(updated);
    setJsonInput(JSON.stringify(updated, null, 2));
  };

  const exampleJson = `[
  {
    "medicine_name": "Paracetamol",
    "generic_name": "Acetaminophen",
    "category": "Pain Relief",
    "batch_number": "PCM2026A",
    "expiry_date": "2027-05-01",
    "quantity": 150,
    "buy_price": 10,
    "sell_price": 15,
    "supplier": "ABC Pharma",
    "barcode": "123456789",
    "description": "Pain relief medicine"
  }
]`;

  return (
    <div className="space-y-4 sm:space-y-6">
      {showScanner && (
        <BarcodeScanner
          onScanSuccess={handleBarcodeScanned}
          onClose={() => setShowScanner(false)}
        />
      )}
      
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <FileJson className="h-6 w-6 sm:h-8 sm:w-8 text-blue-600" />
          <h1 className="text-2xl sm:text-3xl font-bold">JSON Medicine Import</h1>
        </div>
        <Button onClick={() => setShowScanner(true)} variant="outline" size="sm" disabled={scanningForImport}>
          <Scan className="mr-2 h-4 w-4" />
          {scanningForImport ? 'Processing...' : 'Scan to Add'}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <Card>
          <CardHeader className="p-3 sm:p-6">
            <CardTitle className="text-base sm:text-lg">Import Methods</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 p-3 sm:p-6 pt-0">
            <div>
              <label className="block text-sm font-medium mb-2">Upload JSON File</label>
              <div className="flex items-center gap-2">
                <input
                  type="file"
                  accept=".json"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="file-upload"
                />
                <label htmlFor="file-upload">
                  <Button type="button" variant="outline" size="sm" asChild>
                    <span>
                      <Upload className="mr-2 h-4 w-4" />
                      Choose File
                    </span>
                  </Button>
                </label>
              </div>
            </div>

            <div className="border-t pt-4">
              <label className="block text-sm font-medium mb-2">Or Paste JSON</label>
              <textarea
                value={jsonInput}
                onChange={(e) => setJsonInput(e.target.value)}
                placeholder="Paste your JSON here..."
                className="w-full h-48 sm:h-64 p-3 border rounded-md font-mono text-xs sm:text-sm"
              />
              <Button onClick={handleJsonParse} className="mt-2" size="sm">
                Parse JSON
              </Button>
            </div>

            <div className="border-t pt-4">
              <label className="block text-sm font-medium mb-2">Example Format</label>
              <pre className="bg-muted p-3 rounded-md text-xs overflow-x-auto">
                {exampleJson}
              </pre>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="p-3 sm:p-6">
            <CardTitle className="text-base sm:text-lg">Preview ({preview.length} medicines)</CardTitle>
          </CardHeader>
          <CardContent className="p-3 sm:p-6 pt-0">
            {preview.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground text-sm">
                <p>No medicines to preview.</p>
                <p className="mt-2">Scan barcodes or parse JSON to add medicines.</p>
              </div>
            ) : (
              <>
                <div className="max-h-80 sm:max-h-96 overflow-y-auto space-y-3 mb-4">
                  {preview.map((medicine, index) => (
                    <div key={index} className="border rounded-lg p-3 bg-accent/50 relative">
                      <button
                        onClick={() => removeFromPreview(index)}
                        className="absolute top-2 right-2 text-red-600 hover:text-red-800"
                      >
                        ×
                      </button>
                      <div className="font-semibold text-sm sm:text-base pr-6">
                        {medicine.medicine_name || <span className="text-muted-foreground italic">No name</span>}
                      </div>
                      <div className="text-xs sm:text-sm text-muted-foreground grid grid-cols-2 gap-1 mt-1">
                        <span>Generic: {medicine.generic_name || '-'}</span>
                        <span>Qty: {medicine.quantity || 0}</span>
                        <span>Category: {medicine.category || '-'}</span>
                        <span>Price: ${medicine.sell_price || 0}</span>
                        {medicine.barcode && <span className="col-span-2">Barcode: {medicine.barcode}</span>}
                      </div>
                    </div>
                  ))}
                </div>
                <Button onClick={handleImport} disabled={loading} className="w-full" size="sm">
                  {loading ? (
                    <>
                      <LoadingSpinner size="sm" className="mr-2" />
                      Importing {preview.length} Medicines...
                    </>
                  ) : (
                    `Import ${preview.length} Medicines`
                  )}
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
