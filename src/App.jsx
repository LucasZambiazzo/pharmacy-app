import React, { useEffect, useState } from 'react';
import { Package, AlertTriangle, DollarSign } from 'lucide-react';
import { Sidebar } from './components/Sidebar';
import { ProductsPage } from './pages/ProductsPage';
import { CustomersPage } from './pages/CustomersPage';
import { SalesPage } from './pages/SalesPage';
import { SalesHistoryPage } from './pages/SalesHistoryPage';
import { InsuranceManagementPage } from './pages/InsuranceManagementPage';
import { CashRegisterPage } from './pages/CashRegisterPage';
import { ReportsPage } from './pages/ReportsPage';

function Dashboard({ stats }) {
  return (
    <div className="p-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-teal-500 bg-clip-text text-transparent pb-1 leading-normal">
          Resumen General
        </h1>
        <p className="text-gray-500 mt-2">Bienvenido al sistema de gestión.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-100 text-blue-600 rounded-lg">
              <Package size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Productos</p>
              <h2 className="text-2xl font-semibold">{stats.productsCount}</h2>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-red-100 text-red-600 rounded-lg">
              <AlertTriangle size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Stock Bajo</p>
              <h2 className="text-2xl font-semibold">{stats.lowStockCount}</h2>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-100 text-green-600 rounded-lg">
              <DollarSign size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Caja Actual</p>
              <h2 className="text-2xl font-semibold">$0.00</h2>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function App() {
  const [currentView, setCurrentView] = useState('dashboard');
  const [stats, setStats] = useState({ productsCount: 0, lowStockCount: 0 });

  useEffect(() => {
    async function fetchStats() {
      try {
        if (window.electronAPI) {
          const data = await window.electronAPI.getDashboardStats();
          setStats(data);
        }
      } catch (err) {
        console.error('Error fetching stats:', err);
      }
    }
    fetchStats();
  }, [currentView]);

  return (
    <div className="w-full flex min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 font-sans">
      <Sidebar currentView={currentView} onViewChange={setCurrentView} />

      <main className="flex-1 min-w-0 overflow-y-auto">
        {currentView === 'dashboard' && <Dashboard stats={stats} />}
        {currentView === 'products' && <ProductsPage />}
        {currentView === 'sales' && <SalesPage />}
        {currentView === 'sales-history' && <SalesHistoryPage />}
        {currentView === 'insurance' && <InsuranceManagementPage />}
        {currentView === 'customers' && <CustomersPage />}
        {currentView === 'cash-register' && <CashRegisterPage />}
        {currentView === 'reports' && <ReportsPage />}
        {currentView === 'suppliers' && <div className="p-8 text-gray-500">Módulo de Proveedores en desarrollo...</div>}
        {currentView === 'settings' && <div className="p-8 text-gray-500">Configuración en desarrollo...</div>}
      </main>
    </div>
  );
}

export default App;
