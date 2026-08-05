import React, { useState, useEffect } from 'react';
import { 
  History, Search, Filter, Eye, DollarSign, ShoppingBag, 
  TrendingUp, Calendar, CreditCard, Banknote, ShieldCheck, X, FileText, Printer 
} from 'lucide-react';

export function SalesHistoryPage() {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('all');

  // Selected sale modal state
  const [selectedSale, setSelectedSale] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  useEffect(() => {
    loadSales();
  }, [searchTerm]);

  async function loadSales() {
    try {
      setLoading(true);
      if (window.electronAPI) {
        const data = await window.electronAPI.getSales({ search: searchTerm });
        setSales(data || []);
      } else {
        // Demo mock data when running outside Electron
        setSales([
          { id: 104, date: '2026-07-29 11:45:12', total: 4250, payment_method: 'cash', customer_name: 'Juan Pérez', customer_dni: '35123456' },
          { id: 103, date: '2026-07-29 10:20:05', total: 1200, payment_method: 'card', customer_name: null, customer_dni: null },
          { id: 102, date: '2026-07-28 17:30:40', total: 6800, payment_method: 'insurance', customer_name: 'María González', customer_dni: '28987654' },
          { id: 101, date: '2026-07-28 15:10:18', total: 850, payment_method: 'cash', customer_name: null, customer_dni: null },
        ]);
      }
    } catch (err) {
      console.error('Error loading sales history:', err);
    } finally {
      setLoading(false);
    }
  }

  const handleOpenDetail = async (saleId) => {
    setLoadingDetail(true);
    try {
      if (window.electronAPI) {
        const detail = await window.electronAPI.getSaleDetails(saleId);
        setSelectedSale(detail);
      } else {
        // Demo mock detail fallback
        const mockItem = sales.find((s) => s.id === saleId);
        setSelectedSale({
          ...mockItem,
          insurance_plan_name: mockItem?.customer_name ? 'PAMI (40% Desc.)' : null,
          insurance_number: '987654321',
          items: [
            { id: 1, product_name: 'Paracetamol 500mg', barcode: '7791234567890', quantity: 2, price: 850, subtotal: 1700 },
            { id: 2, product_name: 'Amoxidal 500mg Duo', barcode: '7791234567892', quantity: 1, price: 3400, subtotal: 3400 },
          ],
        });
      }
    } catch (err) {
      console.error('Error opening sale detail:', err);
    } finally {
      setLoadingDetail(false);
    }
  };

  // Filter sales by payment method
  const filteredSales = sales.filter((sale) => {
    if (paymentFilter === 'all') return true;
    return sale.payment_method === paymentFilter;
  });

  // Calculate Metrics
  const totalRevenue = sales.reduce((acc, s) => acc + (s.total || 0), 0);
  const totalCount = sales.length;
  const avgTicket = totalCount > 0 ? totalRevenue / totalCount : 0;

  return (
    <div className="p-8 h-full flex flex-col gap-6">
      {/* Header */}
      <header className="flex justify-between items-center shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <History className="text-blue-600 dark:text-blue-400" size={28} />
            Historial de Ventas & Comprobantes
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Registro de operaciones realizadas para auditoría y reclamos
          </p>
        </div>
      </header>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 shrink-0">
        <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400 rounded-xl">
            <DollarSign size={26} />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Total Facturado
            </p>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              ${totalRevenue.toFixed(2)}
            </h2>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-green-100 text-green-600 dark:bg-green-900/40 dark:text-green-400 rounded-xl">
            <ShoppingBag size={26} />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Ventas Registradas
            </p>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              {totalCount} operaciones
            </h2>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-purple-100 text-purple-600 dark:bg-purple-900/40 dark:text-purple-400 rounded-xl">
            <TrendingUp size={26} />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Promedio por Ticket
            </p>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              ${avgTicket.toFixed(2)}
            </h2>
          </div>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-4 shrink-0">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Buscar por N° de Ticket, nombre de cliente o DNI..."
            className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2 bg-white dark:bg-gray-800 p-1 rounded-xl border border-gray-200 dark:border-gray-700 shrink-0 text-xs font-medium">
          <button
            onClick={() => setPaymentFilter('all')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              paymentFilter === 'all'
                ? 'bg-blue-600 text-white font-semibold'
                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
          >
            Todos
          </button>
          <button
            onClick={() => setPaymentFilter('cash')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              paymentFilter === 'cash'
                ? 'bg-blue-600 text-white font-semibold'
                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
          >
            Efectivo
          </button>
          <button
            onClick={() => setPaymentFilter('card')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              paymentFilter === 'card'
                ? 'bg-blue-600 text-white font-semibold'
                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
          >
            Tarjeta
          </button>
          <button
            onClick={() => setPaymentFilter('insurance')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              paymentFilter === 'insurance'
                ? 'bg-blue-600 text-white font-semibold'
                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
          >
            Obra Social
          </button>
        </div>
      </div>

      {/* Sales Table */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 flex-1 overflow-hidden flex flex-col min-h-0">
        <div className="overflow-x-auto flex-1">
          <table className="w-full text-left border-collapse">
            <thead>
                <tr className="border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                <th className="p-4">N° Ticket</th>
                                <th className="p-4">Fecha y Hora</th>
                                <th className="p-4">Comprobante</th>
                                <th className="p-4">Cliente</th>
                                <th className="p-4">Método de Pago</th>
                                <th className="p-4 text-right">Total</th>
                                <th className="p-4 text-center">Acciones</th>
                              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700 text-sm">
              {loading ? (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-gray-400">Cargando historial de ventas...</td>
                </tr>
              ) : filteredSales.length === 0 ? (
                <tr>
                  <td colSpan="6" className="p-12 text-center text-gray-400">
                    No se encontraron registros de ventas.
                  </td>
                </tr>
              ) : (
                filteredSales.map((sale) => (
                  <tr key={sale.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                    <td className="p-4 font-mono font-bold text-blue-600 dark:text-blue-400">
                      #{sale.id}
                    </td>
                    <td className="p-4 text-gray-600 dark:text-gray-300 flex items-center gap-1.5">
                      <Calendar size={14} className="text-gray-400" />
                      {sale.date}
                    </td>
                    <td className="p-4 text-sm text-gray-700 dark:text-gray-300">
                      <div className="font-semibold">{sale.voucher_type || 'B'} - {sale.point_of_sale || 1}-{sale.voucher_number || '---'}</div>
                      {sale.voucher_cae && <div className="text-xs text-gray-400">CAE: {sale.voucher_cae}</div>}
                    </td>
                    <td className="p-4">
                      {sale.customer_name ? (
                        <div>
                          <div className="font-medium text-gray-900 dark:text-gray-100">{sale.customer_name}</div>
                          {sale.customer_dni && (
                            <div className="text-xs text-gray-400">DNI: {sale.customer_dni}</div>
                          )}
                        </div>
                      ) : (
                        <span className="text-gray-400 italic">Consumidor Final</span>
                      )}
                    </td>
                    <td className="p-4">
                      {sale.payment_method === 'cash' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                          <Banknote size={14} /> Efectivo
                        </span>
                      )}
                      {sale.payment_method === 'card' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                          <CreditCard size={14} /> Tarjeta
                        </span>
                      )}
                      {sale.payment_method === 'insurance' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-purple-50 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400">
                          <ShieldCheck size={14} /> Obra Social
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-right font-bold text-gray-900 dark:text-white">
                      ${sale.total.toFixed(2)}
                    </td>
                    <td className="p-4 text-center">
                      <button
                        onClick={() => handleOpenDetail(sale.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <Eye size={14} />
                        <span>Ver Detalle</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Sale Detail Modal */}
      {selectedSale && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-gray-200 dark:border-gray-700 flex flex-col max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="flex justify-between items-center pb-4 border-b border-gray-100 dark:border-gray-700 shrink-0">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 rounded-xl">
                  <FileText size={22} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                    Detalle de Comprobante #{selectedSale.id}
                  </h3>
                  <p className="text-xs text-gray-500">{selectedSale.date}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedSale(null)}
                className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-lg transition-colors cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Content Scrollable */}
            <div className="flex-1 overflow-y-auto py-4 space-y-4 text-sm">
              
              {/* Customer Box */}
              <div className="p-3.5 bg-gray-50 dark:bg-gray-900/50 rounded-xl border border-gray-200 dark:border-gray-700">
                <div className="text-xs font-semibold uppercase text-gray-400 mb-1">Datos del Cliente</div>
                <div className="font-semibold text-gray-900 dark:text-gray-100">
                  {selectedSale.customer_name || 'Consumidor Final'}
                </div>
                {selectedSale.customer_dni && (
                  <div className="text-xs text-gray-500">DNI: {selectedSale.customer_dni}</div>
                )}
                {selectedSale.insurance_plan_name && (
                  <div className="text-xs text-blue-600 dark:text-blue-400 font-semibold mt-1">
                    Obra Social: {selectedSale.insurance_plan_name} (Afiliado: {selectedSale.insurance_number || 'N/A'})
                  </div>
                )}
                {/* Voucher / Comprobante info */}
                <div className="mt-3 text-xs text-gray-600 dark:text-gray-300">
                  <div className="font-medium">Comprobante:</div>
                  <div>{selectedSale.voucher_type || 'B'} - {selectedSale.point_of_sale || 1}-{selectedSale.voucher_number || '---'}</div>
                  {selectedSale.voucher_cae && (
                    <div className="mt-1 text-xs text-gray-500">CAE: {selectedSale.voucher_cae} • Vence: {selectedSale.voucher_cae_expiry ? new Date(selectedSale.voucher_cae_expiry).toLocaleDateString() : 'N/A'}</div>
                  )}
                </div>
              </div>

              {/* Items List Table */}
              <div>
                <div className="text-xs font-semibold uppercase text-gray-400 mb-2">Productos Vendidos</div>
                <div className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-gray-100 dark:bg-gray-700/50 text-gray-600 dark:text-gray-300">
                      <tr>
                        <th className="p-2.5">Producto</th>
                        <th className="p-2.5 text-center">Cant.</th>
                        <th className="p-2.5 text-right">Precio Un.</th>
                        <th className="p-2.5 text-right">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                      {selectedSale.items && selectedSale.items.length > 0 ? (
                        selectedSale.items.map((item) => (
                          <tr key={item.id}>
                            <td className="p-2.5 font-medium text-gray-900 dark:text-gray-100">
                              {item.product_name}
                              {item.droga_base && (
                                <span className="block text-[10px] text-gray-400">{item.droga_base}</span>
                              )}
                            </td>
                            <td className="p-2.5 text-center font-bold">{item.quantity}</td>
                            <td className="p-2.5 text-right text-gray-600 dark:text-gray-400">
                              ${item.price.toFixed(2)}
                            </td>
                            <td className="p-2.5 text-right font-semibold text-gray-900 dark:text-gray-100">
                              ${item.subtotal.toFixed(2)}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="4" className="p-4 text-center text-gray-400">
                            No se pudieron cargar los ítems del comprobante.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Payment Summary */}
              <div className="p-3.5 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl space-y-1">
                <div className="flex justify-between text-xs text-gray-600 dark:text-gray-300">
                  <span>Método de Pago:</span>
                  <span className="font-semibold capitalize">{selectedSale.payment_method}</span>
                </div>
                <div className="flex justify-between text-base font-bold text-gray-900 dark:text-white border-t border-blue-200 dark:border-blue-800 pt-2">
                  <span>Total Cobrado:</span>
                  <span className="text-blue-600 dark:text-blue-400">${selectedSale.total.toFixed(2)}</span>
                </div>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="pt-4 border-t border-gray-100 dark:border-gray-700 shrink-0 flex gap-3">
              <button
                onClick={() => window.print()}
                className="flex-1 py-2.5 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-xl font-semibold text-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <Printer size={16} />
                <span>Imprimir Ticket</span>
              </button>
              <button
                onClick={() => setSelectedSale(null)}
                className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold text-xs transition-colors cursor-pointer"
              >
                Cerrar
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
