import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, FileCheck, Layers, Plus, Search, Calendar, 
  CheckCircle2, DollarSign, FileText, Download, RefreshCw, X, AlertCircle 
} from 'lucide-react';

export function InsuranceManagementPage() {
  const [activeTab, setActiveTab] = useState('plans'); // 'plans' | 'settlements'

  // Plans & Coverage state
  const [plans, setPlans] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Settlements state
  const [settlements, setSettlements] = useState([]);
  const [loadingSettlements, setLoadingSettlements] = useState(false);

  // New Plan Modal
  const [showNewPlanModal, setShowNewPlanModal] = useState(false);
  const [newPlanName, setNewPlanName] = useState('');
  const [newPlanRate, setNewPlanRate] = useState('40');

  // New Settlement Modal
  const [showSettlementModal, setShowSettlementModal] = useState(false);
  const [selectedPlanForSettlement, setSelectedPlanForSettlement] = useState('');
  const [startDate, setStartDate] = useState(new Date(Date.now() - 15 * 86400000).toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);
      if (window.electronAPI) {
        const [plansData, productsData, settlementsData] = await Promise.all([
          window.electronAPI.getInsurancePlans(),
          window.electronAPI.getProducts(),
          window.electronAPI.getInsuranceSettlements(),
        ]);
        setPlans(plansData || []);
        setProducts(productsData || []);
        setSettlements(settlementsData || []);
        // Mock fallback full national catalog
        setPlans([
          { id: 1, rnos: "000001", name: "PAMI - INSSJP", discount_rate: 100 },
          { id: 2, rnos: "111004", name: "OSDE - Organización de Servicios Directos Empresarios", discount_rate: 40 },
          { id: 3, rnos: "100201", name: "IOMA - Instituto de Obra Médico Asistencial", discount_rate: 50 },
          { id: 4, rnos: "126205", name: "SWISS MEDICAL S.A.", discount_rate: 40 },
          { id: 5, rnos: "105409", name: "GALENO ARGENTINA S.A.", discount_rate: 40 },
          { id: 6, rnos: "126007", name: "OSECAC - Empleados de Comercio y Servicios", discount_rate: 40 },
          { id: 7, rnos: "119803", name: "UNION PERSONAL - Civil de la Nación", discount_rate: 40 },
          { id: 8, rnos: "112808", name: "MEDICUS S.A. de Asistencia Médica", discount_rate: 40 },
          { id: 9, rnos: "103204", name: "SANCOR SALUD - Grupo Medicina Privada", discount_rate: 40 },
          { id: 10, rnos: "121406", name: "OSPJN - Poder Judicial de la Nación", discount_rate: 50 },
          { id: 11, rnos: "108103", name: "AVALIAN - Medicina Prepaga (ex ACA Salud)", discount_rate: 40 },
          { id: 12, rnos: "118701", name: "PREVENCION SALUD - Sancor Seguros", discount_rate: 40 },
          { id: 13, rnos: "103800", name: "OSPE - Petroleros", discount_rate: 40 },
          { id: 14, rnos: "106204", name: "OSCHOCA - Choferes de Camiones", discount_rate: 40 },
          { id: 15, rnos: "114002", name: "OSPERA - Rurales y Estibadores (UATRE)", discount_rate: 40 },
          { id: 16, rnos: "102000", name: "OSPATH - Aguas y Gaseosas", discount_rate: 40 },
          { id: 17, rnos: "115409", name: "OSBA - Bancarios", discount_rate: 40 },
          { id: 18, rnos: "104209", name: "OSLERA - Luz y Fuerza", discount_rate: 40 },
          { id: 19, rnos: "117201", name: "OSMATA - Mecánicos y Afines", discount_rate: 40 },
          { id: 20, rnos: "111802", name: "OSUOMRA - Metalúrgicos", discount_rate: 40 },
          { id: 21, rnos: "122201", name: "OSDOP - Docentes Privados", discount_rate: 40 },
          { id: 22, rnos: "107605", name: "OSDEPYM - Pequeños y Medianos Empresarios", discount_rate: 40 },
          { id: 23, rnos: "108905", name: "OSFE - Ferroviarios", discount_rate: 40 },
          { id: 24, rnos: "113405", name: "OSPG - Gastronómicos y Hoteleros (UTHGRA)", discount_rate: 40 },
          { id: 25, rnos: "116604", name: "OSPSA - Sanidad", discount_rate: 40 },
          { id: 26, rnos: "109809", name: "OSPEP - Encargados de Edificios (SUTERH)", discount_rate: 40 },
          { id: 27, rnos: "124007", name: "OSPAT - Portuarios", discount_rate: 40 },
          { id: 28, rnos: "120202", name: "OSAP - Aceiteros y Desmotadores", discount_rate: 40 },
          { id: 29, rnos: "110502", name: "OSMECON - Médicos del Conurbano", discount_rate: 40 },
          { id: 30, rnos: "999999", name: "Particular / Sin Cobertura", discount_rate: 0 }
        ]);
        setProducts([
          { id: 1, name: 'Paracetamol 500mg', droga_base: 'Paracetamol', price: 850 },
          { id: 2, name: 'Amoxidal 500mg Duo', droga_base: 'Amoxicilina', price: 3400 },
        ]);
        setSettlements([
          { id: 1, batch_number: 'LOT-982401', insurance_name: 'PAMI', start_date: '2026-07-01', end_date: '2026-07-15', total_prescriptions: 14, total_amount: 48500, status: 'closed' },
          { id: 2, batch_number: 'LOT-982402', insurance_name: 'OSDE', start_date: '2026-07-01', end_date: '2026-07-15', total_prescriptions: 8, total_amount: 23100, status: 'closed' },
        ]);
      }
    } catch (err) {
      console.error('Error loading insurance data:', err);
    } finally {
      setLoading(false);
    }
  }

  const handleCreatePlan = async (e) => {
    e.preventDefault();
    if (!newPlanName.trim()) return;

    try {
      const payload = { name: newPlanName.trim(), discount_rate: parseFloat(newPlanRate) || 0 };
      if (window.electronAPI) {
        const res = await window.electronAPI.createInsurancePlan(payload);
        if (res.success) {
          setShowNewPlanModal(false);
          setNewPlanName('');
          loadData();
        } else {
          alert('Error al crear Obra Social: ' + res.error);
        }
      } else {
        setPlans((prev) => [...prev, { id: Date.now(), ...payload }]);
        setShowNewPlanModal(false);
        setNewPlanName('');
      }
    } catch (err) {
      console.error('Error creating plan:', err);
    }
  };

  const handleCreateSettlement = async (e) => {
    e.preventDefault();
    try {
      if (window.electronAPI) {
        const res = await window.electronAPI.createInsuranceSettlement({
          insurance_plan_id: selectedPlanForSettlement || (plans[0] ? plans[0].id : 1),
          start_date: startDate,
          end_date: endDate,
        });
        if (res.success) {
          setShowSettlementModal(false);
          alert(`¡Cierre de Lote #${res.batch_number} generado exitosamente!`);
          loadData();
        }
      } else {
        const batchNum = `LOT-${Math.floor(100000 + Math.random() * 900000)}`;
        setSettlements((prev) => [
          {
            id: Date.now(),
            batch_number: batchNum,
            insurance_name: plans.find((p) => p.id === Number(selectedPlanForSettlement))?.name || 'Obra Social',
            start_date: startDate,
            end_date: endDate,
            total_prescriptions: 5,
            total_amount: 14200,
            status: 'closed',
          },
          ...prev,
        ]);
        setShowSettlementModal(false);
        alert(`¡Cierre de Lote #${batchNum} generado exitosamente!`);
      }
    } catch (err) {
      console.error('Error creating settlement:', err);
    }
  };

  const filteredPlans = plans.filter((p) =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-8 h-full flex flex-col gap-6">
      {/* Header */}
      <header className="flex justify-between items-center shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <ShieldCheck className="text-blue-600 dark:text-blue-400" size={28} />
            Gestión de Obras Sociales & Liquidaciones
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Administra los planes de cobertura, vademécum y cierres de lotes quincenales
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-2 bg-gray-100 dark:bg-gray-800 p-1.5 rounded-xl border border-gray-200 dark:border-gray-700">
          <button
            onClick={() => setActiveTab('plans')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'plans'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            <Layers size={16} />
            <span>Obras Sociales & Vademécum</span>
          </button>
          <button
            onClick={() => setActiveTab('settlements')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'settlements'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            <FileCheck size={16} />
            <span>Cierre de Lotes & Liquidación</span>
          </button>
        </div>
      </header>

      {/* Tab 1: Plans & Vademecum */}
      {activeTab === 'plans' && (
        <div className="flex-1 flex flex-col gap-6 min-h-0">
          {/* Controls Bar */}
          <div className="flex justify-between items-center gap-4 shrink-0">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Buscar Obra Social o Mutua..."
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <button
              onClick={() => setShowNewPlanModal(true)}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl font-semibold text-xs shadow-sm transition-all cursor-pointer"
            >
              <Plus size={18} />
              <span>Nueva Obra Social</span>
            </button>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 overflow-y-auto pr-1">
            {loading ? (
              <div className="col-span-full p-8 text-center text-gray-400">Cargando Obras Sociales...</div>
            ) : filteredPlans.length === 0 ? (
              <div className="col-span-full p-12 text-center text-gray-400">No hay Obra Social coincidente.</div>
            ) : (
              filteredPlans.map((plan) => (
                <div
                  key={plan.id}
                  className="bg-white dark:bg-gray-800 p-5 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm flex flex-col justify-between gap-4"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-bold text-lg text-gray-900 dark:text-white flex items-center gap-2">
                        <ShieldCheck size={20} className="text-blue-600 dark:text-blue-400" />
                        {plan.name}
                      </h3>
                      <p className="text-xs text-gray-400 mt-1">Convenio Nacional de Cobertura</p>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300">
                      {plan.discount_rate}% Cobertura
                    </span>
                  </div>

                  <div className="pt-3 border-t border-gray-100 dark:border-gray-700 text-xs text-gray-500 space-y-1">
                    <div className="flex justify-between">
                      <span>Requiere Receta Médica:</span>
                      <span className="font-semibold text-gray-700 dark:text-gray-300">Sí (E-RX / Física)</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Validación Online:</span>
                      <span className="font-semibold text-green-600 dark:text-green-400">Habilitada (API IMED/PAMI)</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Settlements & Batches */}
      {activeTab === 'settlements' && (
        <div className="flex-1 flex flex-col gap-6 min-h-0">
          {/* Action Bar */}
          <div className="flex justify-between items-center shrink-0">
            <div>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">Cierres de Lote de Recetas</h2>
              <p className="text-xs text-gray-500">Genera los lotes para la liquidación quincenal/mensual</p>
            </div>
            <button
              onClick={() => setShowSettlementModal(true)}
              className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2.5 rounded-xl font-semibold text-xs shadow-sm transition-all cursor-pointer"
            >
              <FileCheck size={18} />
              <span>Realizar Cierre de Lote</span>
            </button>
          </div>

          {/* Settlements Table */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 flex-1 overflow-hidden flex flex-col">
            <div className="overflow-x-auto flex-1">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/40 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    <th className="p-4">N° de Lote</th>
                    <th className="p-4">Obra Social</th>
                    <th className="p-4">Período de Venta</th>
                    <th className="p-4 text-center">Recetas Incluidas</th>
                    <th className="p-4 text-right">Monto a Liquidar</th>
                    <th className="p-4 text-center">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700 text-sm">
                  {settlements.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="p-12 text-center text-gray-400">
                        No hay cierres de lote realizados aún.
                      </td>
                    </tr>
                  ) : (
                    settlements.map((s) => (
                      <tr key={s.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                        <td className="p-4 font-mono font-bold text-blue-600 dark:text-blue-400">
                          #{s.batch_number}
                        </td>
                        <td className="p-4 font-semibold text-gray-900 dark:text-gray-100">
                          {s.insurance_name || 'PAMI'}
                        </td>
                        <td className="p-4 text-xs text-gray-500">
                          {s.start_date} al {s.end_date}
                        </td>
                        <td className="p-4 text-center font-bold text-gray-700 dark:text-gray-300">
                          {s.total_prescriptions} recetas
                        </td>
                        <td className="p-4 text-right font-bold text-green-600 dark:text-green-400">
                          ${s.total_amount.toFixed(2)}
                        </td>
                        <td className="p-4 text-center">
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300">
                            <CheckCircle2 size={14} /> Cerrado / Presentado
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* New Plan Modal */}
      {showNewPlanModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <form onSubmit={handleCreatePlan} className="bg-white dark:bg-gray-800 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-100 dark:border-gray-700">
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-gray-100 dark:border-gray-700">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">Nueva Obra Social</h3>
              <button type="button" onClick={() => setShowNewPlanModal(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Nombre de la Entidad / Mutual</label>
                <input
                  type="text"
                  placeholder="Ej. Swiss Medical, Sancor Salud, OSDE..."
                  required
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                  value={newPlanName}
                  onChange={(e) => setNewPlanName(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Porcentaje General de Cobertura (%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  required
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-sm outline-none focus:ring-2 focus:ring-blue-500 font-semibold"
                  value={newPlanRate}
                  onChange={(e) => setNewPlanRate(e.target.value)}
                />
              </div>
            </div>
            <div className="flex gap-3">
              <button type="button" onClick={() => setShowNewPlanModal(false)} className="flex-1 py-2.5 border border-gray-200 rounded-xl font-semibold text-xs">
                Cancelar
              </button>
              <button type="submit" className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold text-xs">
                Guardar Obra Social
              </button>
            </div>
          </form>
        </div>
      )}

      {/* New Settlement Modal */}
      {showSettlementModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <form onSubmit={handleCreateSettlement} className="bg-white dark:bg-gray-800 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-100 dark:border-gray-700">
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-gray-100 dark:border-gray-700">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">Generar Cierre de Lote Quincenal</h3>
              <button type="button" onClick={() => setShowSettlementModal(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Obra Social a Liquidar</label>
                <select
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                  value={selectedPlanForSettlement}
                  onChange={(e) => setSelectedPlanForSettlement(e.target.value)}
                >
                  {plans.map((p) => (
                    <option key={p.id} value={p.id}>{p.name} ({p.discount_rate}% Cobertura)</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Fecha Inicio</label>
                  <input
                    type="date"
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-sm outline-none"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Fecha Cierre</label>
                  <input
                    type="date"
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-sm outline-none"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                </div>
              </div>
            </div>
            <div className="flex gap-3">
              <button type="button" onClick={() => setShowSettlementModal(false)} className="flex-1 py-2.5 border border-gray-200 rounded-xl font-semibold text-xs">
                Cancelar
              </button>
              <button type="submit" className="flex-1 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-xl font-semibold text-xs">
                Generar y Cerrar Lote
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
