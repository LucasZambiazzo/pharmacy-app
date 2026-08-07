import React, { useEffect, useMemo, useState } from 'react';
import { Lock, Unlock, DollarSign, CalendarDays, CircleDollarSign, TrendingUp } from 'lucide-react';

export function CashRegisterPage() {
  const [activeSession, setActiveSession] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openingAmount, setOpeningAmount] = useState('');
  const [closingAmount, setClosingAmount] = useState('');
  const [notes, setNotes] = useState('');
  const [processing, setProcessing] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      if (window.electronAPI) {
        const [active, historyData] = await Promise.all([
          window.electronAPI.getActiveCashRegister(),
          window.electronAPI.getCashRegisterHistory(),
        ]);
        setActiveSession(active || null);
        setHistory(historyData || []);
      } else {
        setActiveSession(null);
        setHistory([]);
      }
    } catch (err) {
      console.error('Error loading cash register data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenRegister = async (e) => {
    e.preventDefault();
    const amount = Number(openingAmount);
    if (!amount || amount <= 0) {
      alert('Ingresá un monto inicial válido.');
      return;
    }

    try {
      setProcessing(true);
      const res = await window.electronAPI.openCashRegister({ start_amount: amount, notes });
      if (res?.success) {
        setOpeningAmount('');
        setNotes('');
        await loadData();
      } else {
        alert(res?.error || 'No se pudo abrir la caja.');
      }
    } catch (err) {
      console.error(err);
      alert('No se pudo abrir la caja.');
    } finally {
      setProcessing(false);
    }
  };

  const handleCloseRegister = async (e) => {
    e.preventDefault();
    const amount = Number(closingAmount);
    if (!activeSession) {
      alert('No hay una caja abierta para cerrar.');
      return;
    }

    if (!amount || amount < 0) {
      alert('Ingresá un monto de cierre válido.');
      return;
    }

    try {
      setProcessing(true);
      const res = await window.electronAPI.closeCashRegister({ id: activeSession.id, end_amount: amount, notes });
      if (res?.success) {
        setClosingAmount('');
        setNotes('');
        await loadData();
      } else {
        alert(res?.error || 'No se pudo cerrar la caja.');
      }
    } catch (err) {
      console.error(err);
      alert('No se pudo cerrar la caja.');
    } finally {
      setProcessing(false);
    }
  };

  const summary = useMemo(() => {
    if (!history.length) return { totalOpen: 0, totalClosed: 0 };
    const totalOpen = history.filter((row) => row.status === 'open').length;
    const totalClosed = history.filter((row) => row.status === 'closed').length;
    return { totalOpen, totalClosed };
  }, [history]);

  return (
    <div className="p-8 h-full flex flex-col gap-6">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Caja y Cierres de Turno</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Controla el inicio y cierre de la caja para auditoría básica y operaciones diarias.</p>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Estado actual de la caja</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">Se registra la apertura inicial y el cierre del turno.</p>
            </div>
            <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-semibold ${activeSession ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300' : 'bg-gray-100 text-gray-700 dark:bg-gray-700/50 dark:text-gray-300'}`}>
              {activeSession ? <Unlock size={16} /> : <Lock size={16} />}
              {activeSession ? 'Caja abierta' : 'Caja cerrada'}
            </span>
          </div>

          {loading ? (
            <div className="text-sm text-gray-500">Cargando estado de caja...</div>
          ) : activeSession ? (
            <div className="rounded-xl border border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/20 p-4 space-y-2">
              <div className="flex items-center gap-2 text-green-700 dark:text-green-300 font-semibold">
                <CircleDollarSign size={18} /> Caja activa
              </div>
              <div className="text-sm text-gray-700 dark:text-gray-300">
                <div><strong>Inicio:</strong> {new Date(activeSession.open_time).toLocaleString()}</div>
                <div><strong>Monto inicial:</strong> ${Number(activeSession.start_amount || 0).toFixed(2)}</div>
                {activeSession.notes ? <div><strong>Notas:</strong> {activeSession.notes}</div> : null}
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/40 p-4 text-sm text-gray-600 dark:text-gray-300">
              No hay una caja abierta. Registrá el monto inicial para comenzar el turno.
            </div>
          )}

          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <form onSubmit={handleOpenRegister} className="rounded-xl border border-gray-200 dark:border-gray-700 p-4 space-y-3">
              <h3 className="font-semibold text-gray-900 dark:text-white">Abrir caja</h3>
              <label className="block text-sm text-gray-600 dark:text-gray-300">
                Monto inicial
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={openingAmount}
                  onChange={(e) => setOpeningAmount(e.target.value)}
                  className="mt-1 w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="0.00"
                />
              </label>
              <label className="block text-sm text-gray-600 dark:text-gray-300">
                Observaciones
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="mt-1 w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="Ej. inicio de turno"
                />
              </label>
              <button type="submit" disabled={processing || !!activeSession} className="w-full py-2 rounded-lg bg-blue-600 text-white font-semibold disabled:opacity-60">
                {processing ? 'Procesando...' : 'Abrir caja'}
              </button>
            </form>

            <form onSubmit={handleCloseRegister} className="rounded-xl border border-gray-200 dark:border-gray-700 p-4 space-y-3">
              <h3 className="font-semibold text-gray-900 dark:text-white">Cerrar caja</h3>
              <label className="block text-sm text-gray-600 dark:text-gray-300">
                Monto final
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={closingAmount}
                  onChange={(e) => setClosingAmount(e.target.value)}
                  className="mt-1 w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="0.00"
                />
              </label>
              <label className="block text-sm text-gray-600 dark:text-gray-300">
                Observaciones
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="mt-1 w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="Ej. cierre de turno"
                />
              </label>
              <button type="submit" disabled={processing || !activeSession} className="w-full py-2 rounded-lg bg-green-600 text-white font-semibold disabled:opacity-60">
                {processing ? 'Procesando...' : 'Cerrar caja'}
              </button>
            </form>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-300 rounded-xl">
                <DollarSign size={20} />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white">Resumen</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">Turnos registrados</p>
              </div>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-gray-600 dark:text-gray-300"><span>Abiertas</span><strong>{summary.totalOpen}</strong></div>
              <div className="flex justify-between text-gray-600 dark:text-gray-300"><span>Cerradas</span><strong>{summary.totalClosed}</strong></div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-300 rounded-xl">
                <CalendarDays size={20} />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white">Historial reciente</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">Últimos cierres y aperturas</p>
              </div>
            </div>
            <div className="space-y-2 text-sm">
              {history.slice(0, 5).map((row) => (
                <div key={row.id} className="rounded-lg border border-gray-200 dark:border-gray-700 p-2">
                  <div className="flex justify-between">
                    <span className="font-medium text-gray-900 dark:text-white">{row.status === 'open' ? 'Apertura' : 'Cierre'}</span>
                    <span className={`text-xs font-semibold ${row.status === 'open' ? 'text-green-600' : 'text-blue-600'}`}>{row.status}</span>
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">{new Date(row.open_time).toLocaleString()}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">Monto inicial: ${Number(row.start_amount || 0).toFixed(2)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
