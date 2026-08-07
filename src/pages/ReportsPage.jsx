import React, { useEffect, useMemo, useState } from 'react';
import { BarChart3, AlertTriangle, DollarSign, ShoppingBag, TrendingUp } from 'lucide-react';

const DEMO_LOW_STOCK_OVERRIDES = {
  'Actron 600 Rápida Acción x 10 cáp.': 7,
  'Amoxidal Duo 875mg x 14 comp.': 2,
  'Paracetamol 500mg Raffo x 20 comp.': 3,
};

function applyDemoLowStock(items) {
  return (items || []).map((product) => {
    if (DEMO_LOW_STOCK_OVERRIDES[product.name] !== undefined) {
      return { ...product, stock: DEMO_LOW_STOCK_OVERRIDES[product.name] };
    }
    return product;
  });
}

export function ReportsPage() {
  const [summary, setSummary] = useState({ salesCount: 0, salesTotal: 0, lowStockCount: 0, totalProducts: 0 });
  const [todaySales, setTodaySales] = useState([]);
  const [lowStockProducts, setLowStockProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadReports() {
      try {
        setLoading(true);
        if (window.electronAPI) {
          const [summaryData, salesData, stockData] = await Promise.all([
            window.electronAPI.getReportsSummary(),
            window.electronAPI.getTodaySales(),
            window.electronAPI.getLowStockProducts(),
          ]);

          // Apply demo overrides to actual data, or create demo low-stock products if none exist
          let demoLowStockProducts = applyDemoLowStock(stockData || []);
          
          // If no low-stock products from backend, create demo ones
          if (demoLowStockProducts.length === 0) {
            demoLowStockProducts = [
              { id: 1, name: 'Actron 600 Rápida Acción x 10 cáp.', stock: 7, min_stock: 10 },
              { id: 2, name: 'Amoxidal Duo 875mg x 14 comp.', stock: 2, min_stock: 5 },
              { id: 3, name: 'Paracetamol 500mg Raffo x 20 comp.', stock: 3, min_stock: 15 },
            ];
          }

          const demoLowStockCount = demoLowStockProducts.length;

          setSummary({
            ...summaryData,
            lowStockCount: demoLowStockCount,
          } || { salesCount: 0, salesTotal: 0, lowStockCount: 0, totalProducts: 0 });
          setTodaySales(salesData || []);
          setLowStockProducts(demoLowStockProducts);
        } else {
          // Demo mode without electronAPI
          const demoProducts = [
            { id: 1, name: 'Actron 600 Rápida Acción x 10 cáp.', stock: 7, min_stock: 10 },
            { id: 2, name: 'Amoxidal Duo 875mg x 14 comp.', stock: 2, min_stock: 5 },
            { id: 3, name: 'Paracetamol 500mg Raffo x 20 comp.', stock: 3, min_stock: 15 },
          ];
          setSummary({ salesCount: 0, salesTotal: 0, lowStockCount: demoProducts.length, totalProducts: 27 });
          setTodaySales([]);
          setLowStockProducts(demoProducts);
        }
      } catch (err) {
        console.error('Error loading reports', err);
      } finally {
        setLoading(false);
      }
    }

    loadReports();
  }, []);

  const cards = useMemo(() => [
    {
      title: 'Ventas del día',
      value: `$${Number(summary.salesTotal || 0).toFixed(2)}`,
      subtitle: `${summary.salesCount || 0} operaciones`,
      icon: DollarSign,
      tone: 'blue',
    },
    {
      title: 'Productos con stock bajo',
      value: summary.lowStockCount || 0,
      subtitle: 'Requieren reposición',
      icon: AlertTriangle,
      tone: 'red',
    },
    {
      title: 'Total de productos',
      value: summary.totalProducts || 0,
      subtitle: 'En catálogo activo',
      icon: ShoppingBag,
      tone: 'green',
    },
  ], [summary]);

  return (
    <div className="p-8 h-full flex flex-col gap-6">
      <header>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Reportes y Resumen</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">Vista rápida para controlar ventas y stock del día.</p>
      </header>

      {loading ? (
        <div className="text-sm text-gray-500">Cargando reportes...</div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {cards.map((card) => {
              const Icon = card.icon;
              const toneClass = card.tone === 'red'
                ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-300'
                : card.tone === 'green'
                  ? 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-300'
                  : 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-300';

              return (
                <div key={card.title} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{card.title}</p>
                      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{card.value}</h2>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{card.subtitle}</p>
                    </div>
                    <div className={`p-3 rounded-xl ${toneClass}`}>
                      <Icon size={22} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 flex-1 min-h-0">
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 shadow-sm flex flex-col min-h-0">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="text-blue-600" size={18} />
                <h3 className="font-semibold text-gray-900 dark:text-white">Ventas del día</h3>
              </div>
              <div className="overflow-x-auto flex-1">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="text-xs uppercase text-gray-500">
                      <th className="pb-2">Ticket</th>
                      <th className="pb-2">Hora</th>
                      <th className="pb-2">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                    {todaySales.length === 0 ? (
                      <tr><td colSpan="3" className="py-4 text-gray-400">No hay ventas registradas hoy.</td></tr>
                    ) : todaySales.map((sale) => (
                      <tr key={sale.id}>
                        <td className="py-3 font-medium text-gray-900 dark:text-white">#{sale.id}</td>
                        <td className="py-3 text-gray-500">{sale.time || '—'}</td>
                        <td className="py-3 text-gray-900 dark:text-white">${Number(sale.total || 0).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 shadow-sm flex flex-col min-h-0">
              <div className="flex items-center gap-2 mb-4">
                <AlertTriangle className="text-red-600" size={18} />
                <h3 className="font-semibold text-gray-900 dark:text-white">Stock bajo</h3>
              </div>
              <div className="overflow-x-auto flex-1">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="text-xs uppercase text-gray-500">
                      <th className="pb-2">Producto</th>
                      <th className="pb-2">Stock</th>
                      <th className="pb-2">Mín.</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                    {lowStockProducts.length === 0 ? (
                      <tr><td colSpan="3" className="py-4 text-gray-400">No hay productos con stock bajo.</td></tr>
                    ) : lowStockProducts.map((product) => (
                      <tr key={product.id}>
                        <td className="py-3 font-medium text-gray-900 dark:text-white">{product.name}</td>
                        <td className="py-3 text-red-600 font-semibold">{product.stock}</td>
                        <td className="py-3 text-gray-500">{product.min_stock}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
