import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Inventory } from './pages/Inventory';
import { AddMedicine } from './pages/AddMedicine';
import { EditMedicine } from './pages/EditMedicine';
import { Sales } from './pages/Sales';
import { LowStock } from './pages/LowStock';
import { ExpiryMonitor } from './pages/ExpiryMonitor';
import { Reports } from './pages/Reports';
import { JsonImport } from './pages/JsonImport';

function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/inventory" element={<Inventory />} />
          <Route path="/inventory/add" element={<AddMedicine />} />
          <Route path="/inventory/edit/:id" element={<EditMedicine />} />
          <Route path="/sales" element={<Sales />} />
          <Route path="/low-stock" element={<LowStock />} />
          <Route path="/expiry" element={<ExpiryMonitor />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/import" element={<JsonImport />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
