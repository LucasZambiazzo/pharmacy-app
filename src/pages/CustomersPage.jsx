import React, { useState, useEffect } from 'react';
import { Search, Plus, Filter, MoreVertical, UserX, Phone, CreditCard } from 'lucide-react';
import { CustomerModal, NATIONAL_INSURANCES_CATALOG } from '../components/CustomerModal';

export function CustomersPage() {
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [customerToEdit, setCustomerToEdit] = useState(null);

    useEffect(() => {
        loadCustomers();
    }, [searchTerm]);

    const INITIAL_CUSTOMERS = [
        { id: 1, name: 'Juan Pérez', dni: '35123456', phone: '1144332211', email: 'juan@email.com', insurance_plan_name: 'PAMI - INSSJP', insurance_number: '98765432' },
        { id: 2, name: 'María González', dni: '28987654', phone: '1155667788', email: 'maria@email.com', insurance_plan_name: 'OSDE - Organización de Servicios Directos Empresarios', insurance_number: '12345678' }
    ];

    async function loadCustomers() {
        try {
            if (window.electronAPI) {
                const data = await window.electronAPI.getCustomers({ search: searchTerm });
                setCustomers(data || []);
            } else {
                const stored = localStorage.getItem('farmasys_customers');
                let list = stored ? JSON.parse(stored) : INITIAL_CUSTOMERS;
                if (searchTerm.trim()) {
                    const term = searchTerm.toLowerCase().trim();
                    list = list.filter(c => c.name.toLowerCase().includes(term) || (c.dni && c.dni.includes(term)));
                }
                setCustomers(list);
            }
        } catch (err) {
            console.error("Failed to load customers", err);
        } finally {
            setLoading(false);
        }
    }

    async function handleSaveCustomer(customerData) {
        try {
            if (window.electronAPI) {
                let result;
                if (customerToEdit) {
                    result = await window.electronAPI.updateCustomer({ ...customerData, id: customerToEdit.id });
                } else {
                    result = await window.electronAPI.createCustomer(customerData);
                }

                if (result.success) {
                    setIsModalOpen(false);
                    setCustomerToEdit(null);
                    await loadCustomers();
                } else {
                    alert('Error al guardar: ' + result.error);
                }
            } else {
                // Browser fallback with localStorage persistence
                const stored = localStorage.getItem('farmasys_customers');
                const list = stored ? JSON.parse(stored) : INITIAL_CUSTOMERS;

                const selectedPlan = NATIONAL_INSURANCES_CATALOG.find((p) => String(p.id) === String(customerData.insurance_plan_id));
                const planName = customerData.insurance_plan_name || (selectedPlan ? selectedPlan.name : 'Particular / Sin Cobertura');

                const newCustomerObj = {
                    id: customerToEdit ? customerToEdit.id : Date.now(),
                    ...customerData,
                    insurance_plan_name: planName,
                };

                let updatedList;
                if (customerToEdit) {
                    updatedList = list.map((c) => (c.id === customerToEdit.id ? newCustomerObj : c));
                } else {
                    updatedList = [newCustomerObj, ...list];
                }

                localStorage.setItem('farmasys_customers', JSON.stringify(updatedList));
                setCustomers(updatedList);
                setIsModalOpen(false);
                setCustomerToEdit(null);
            }
        } catch (err) {
            console.error("Error saving customer:", err);
            alert("Error inesperado al guardar el cliente");
        }
    }

    async function handleDelete(id) {
        if (!confirm('¿Estás seguro de eliminar este cliente?')) return;
        try {
            if (window.electronAPI) {
                const result = await window.electronAPI.deleteCustomer(id);
                if (result.success) {
                    loadCustomers();
                } else {
                    alert('Error al eliminar: ' + result.error);
                }
            }
        } catch (err) {
            console.error("Error deleting customer:", err);
        }
    }

    function openModal(customer = null) {
        setCustomerToEdit(customer);
        setIsModalOpen(true);
    }

    return (
        <div className="p-8 h-full flex flex-col">
            <header className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Directorio de Clientes</h1>
                    <p className="text-gray-500 dark:text-gray-400">Administra pacientes y afiliados</p>
                </div>
                <button
                    onClick={() => openModal()}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg shadow-sm transition-all hover:shadow-md cursor-pointer"
                >
                    <Plus size={20} />
                    <span>Nuevo Cliente</span>
                </button>
            </header>

            {/* Search */}
            <div className="flex gap-4 mb-6">
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    <input
                        type="text"
                        placeholder="Buscar por nombre o DNI..."
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* Table */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 flex-1 overflow-hidden flex flex-col">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                                <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Nombre / DNI</th>
                                <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Contacto</th>
                                <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Obra Social</th>
                                <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Dirección</th>
                                <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-center">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                            {loading ? (
                                <tr>
                                    <td colSpan="5" className="p-8 text-center text-gray-400">Cargando clientes...</td>
                                </tr>
                            ) : customers.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="p-12 text-center text-gray-400">
                                        <div className="flex flex-col items-center gap-3">
                                            <div className="p-4 bg-gray-100 dark:bg-gray-700/50 rounded-full">
                                                <UserX size={32} />
                                            </div>
                                            <p>No se encontraron clientes.</p>
                                            <span className="text-sm">Registra un nuevo paciente para comenzar.</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                customers.map((customer) => (
                                    <tr key={customer.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                                        <td className="p-4">
                                            <div className="font-medium text-gray-900 dark:text-gray-100">{customer.name}</div>
                                            <div className="text-sm text-gray-500">DNI: {customer.dni || 'No registrado'}</div>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                                                <Phone size={14} />
                                                <span>{customer.phone || '-'}</span>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                                                <CreditCard size={14} />
                                                <div className="flex flex-col">
                                                    <span className="font-medium text-gray-800 dark:text-gray-200">{customer.insurance_plan_name || 'Particular'}</span>
                                                    <div className="flex flex-col text-xs text-gray-500">
                                                        {customer.affiliate_plan && <span>Plan: {customer.affiliate_plan}</span>}
                                                        {customer.insurance_number && <span>Nº {customer.insurance_number}</span>}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4 text-sm text-gray-500 max-w-[200px] truncate">
                                            {customer.address || '-'}
                                        </td>
                                        <td className="p-4 text-center">
                                            <div className="flex justify-center gap-2">
                                                <button
                                                    onClick={() => openModal(customer)}
                                                    className="p-2 hover:bg-blue-50 dark:hover:bg-blue-900/30 text-blue-600 rounded-lg transition-colors"
                                                    title="Editar"
                                                >
                                                    <MoreVertical size={18} />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(customer.id)}
                                                    className="p-2 hover:bg-red-50 dark:hover:bg-red-900/30 text-red-500 rounded-lg transition-colors"
                                                    title="Eliminar"
                                                >
                                                    <UserX size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <CustomerModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={handleSaveCustomer}
                customerToEdit={customerToEdit}
            />
        </div>
    );
}
