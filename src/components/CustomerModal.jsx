import React, { useState, useEffect } from 'react';
import { X, Save, User } from 'lucide-react';

export const NATIONAL_INSURANCES_CATALOG = [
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
];

export function CustomerModal({ isOpen, onClose, onSave, customerToEdit = null }) {
    const [insurancePlans, setInsurancePlans] = useState([]);
    const [insuranceSearch, setInsuranceSearch] = useState('');
    const [showInsuranceDropdown, setShowInsuranceDropdown] = useState(false);

    const [formData, setFormData] = useState({
        name: '',
        dni: '',
        phone: '',
        email: '',
        address: '',
        insurance_plan_id: '',
        insurance_plan_name: '',
        insurance_number: ''
    });

    const filteredInsurancePlans = insurancePlans.filter((p) => {
        if (!insuranceSearch.trim()) return true;
        const term = insuranceSearch.toLowerCase().trim();
        return (
            p.name.toLowerCase().includes(term) ||
            (p.rnos && p.rnos.toLowerCase().includes(term))
        );
    });

    const selectedPlanObj = insurancePlans.find(p => String(p.id) === String(formData.insurance_plan_id));

    useEffect(() => {
        if (isOpen) {
            loadInsurancePlans();
            if (customerToEdit) {
                const planName = customerToEdit.insurance_plan_name || (
                    NATIONAL_INSURANCES_CATALOG.find(p => String(p.id) === String(customerToEdit.insurance_plan_id))?.name || ''
                );
                setInsuranceSearch(planName);
                setFormData({
                    name: customerToEdit.name || '',
                    dni: customerToEdit.dni || '',
                    phone: customerToEdit.phone || '',
                    email: customerToEdit.email || '',
                    address: customerToEdit.address || '',
                    insurance_plan_id: customerToEdit.insurance_plan_id || '',
                    insurance_plan_name: planName,
                    insurance_number: customerToEdit.insurance_number || '',
                    affiliate_plan: customerToEdit.affiliate_plan || ''
                });
            } else {
                setInsuranceSearch('');
                setFormData({
                    name: '',
                    dni: '',
                    phone: '',
                    email: '',
                    address: '',
                    insurance_plan_id: '',
                    insurance_plan_name: '',
                    insurance_number: '',
                    affiliate_plan: ''
                });
            }
        }
    }, [isOpen, customerToEdit]);

    async function loadInsurancePlans() {
        try {
            if (window.electronAPI) {
                const plans = await window.electronAPI.getInsurancePlans();
                if (plans && plans.length > 0) {
                    setInsurancePlans(plans);
                } else {
                    await seedInsurancePlans();
                }
            } else {
                // Fallback full national insurance catalog when running in browser
                setInsurancePlans(NATIONAL_INSURANCES_CATALOG);
            }
        } catch (err) {
            console.error("Failed to load insurance plans", err);
        }
    }

    async function seedInsurancePlans() {
        for (const plan of NATIONAL_INSURANCES_CATALOG) {
            await window.electronAPI.createInsurancePlan(plan);
        }
        const plans = await window.electronAPI.getInsurancePlans();
        setInsurancePlans(plans);
    }

    if (!isOpen) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
                <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                        <User className="text-blue-600" size={24} />
                        {customerToEdit ? 'Editar Cliente' : 'Nuevo Cliente'}
                    </h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors">
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 overflow-y-auto flex-1">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="col-span-2">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nombre Completo *</label>
                            <input
                                type="text"
                                required
                                className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 outline-none"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                placeholder="Ej. Juan Pérez"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">DNI / Identificación</label>
                            <input
                                type="text"
                                className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 outline-none"
                                value={formData.dni}
                                onChange={(e) => setFormData({ ...formData, dni: e.target.value })}
                                placeholder="Sin puntos ni espacios"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Teléfono / Celular</label>
                            <input
                                type="text"
                                className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 outline-none"
                                value={formData.phone}
                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                placeholder="+54 9 11..."
                            />
                        </div>

                        <div className="col-span-2 md:col-span-1 relative">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Obra Social / Prepaga (Padrón Nacional)
                            </label>
                            
                            <input
                                type="text"
                                placeholder="Escribe para buscar (ej. OSDE, PAMI, OSECAC)..."
                                className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                                value={showInsuranceDropdown ? insuranceSearch : (selectedPlanObj ? selectedPlanObj.name : insuranceSearch)}
                                onChange={(e) => {
                                    setInsuranceSearch(e.target.value);
                                    setShowInsuranceDropdown(true);
                                }}
                                onFocus={() => setShowInsuranceDropdown(true)}
                            />

                            {showInsuranceDropdown && (
                                <div className="absolute left-0 right-0 top-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl max-h-56 overflow-y-auto z-30 divide-y divide-gray-100 dark:divide-gray-700">
                                    {filteredInsurancePlans.length === 0 ? (
                                        <div className="p-3 text-xs text-gray-400 text-center">No se encontraron Obras Sociales coincidentes</div>
                                    ) : (
                                        filteredInsurancePlans.map((plan) => (
                                            <button
                                                key={plan.id}
                                                type="button"
                                                onClick={() => {
                                                    setFormData({ ...formData, insurance_plan_id: plan.id, insurance_plan_name: plan.name });
                                                    setInsuranceSearch(plan.name);
                                                    setShowInsuranceDropdown(false);
                                                }}
                                                className="w-full text-left p-3 hover:bg-blue-50 dark:hover:bg-blue-900/30 flex justify-between items-center text-xs cursor-pointer"
                                            >
                                                <div>
                                                    <div className="font-semibold text-gray-900 dark:text-gray-100">{plan.name}</div>
                                                    {plan.rnos && <div className="text-gray-400 font-mono text-[11px]">RNOS: {plan.rnos}</div>}
                                                </div>
                                                <span className="px-2 py-0.5 bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300 rounded font-bold shrink-0">
                                                    {plan.discount_rate}%
                                                </span>
                                            </button>
                                        ))
                                    )}
                                </div>
                            )}
                        </div>

                        <div className="col-span-2 md:col-span-1">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Plan / Condición</label>
                            <input
                                type="text"
                                className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 outline-none"
                                value={formData.affiliate_plan}
                                onChange={(e) => setFormData({ ...formData, affiliate_plan: e.target.value })}
                                placeholder="Ej. 210, Oro, Platino"
                            />
                        </div>

                        <div className="col-span-2 md:col-span-1">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nro de Credencial / Afiliado</label>
                            <input
                                type="text"
                                className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 outline-none"
                                value={formData.insurance_number}
                                onChange={(e) => setFormData({ ...formData, insurance_number: e.target.value })}
                                placeholder="Ej. A-12345678"
                            />
                        </div>

                        <div className="col-span-2 md:col-span-1">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email (Opcional)</label>
                            <input
                                type="email"
                                className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 outline-none"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                placeholder="juan@email.com"
                            />
                        </div>

                        <div className="col-span-2">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Dirección</label>
                            <input
                                type="text"
                                className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 outline-none"
                                value={formData.address}
                                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                placeholder="Calle, Altura, Ciudad"
                            />
                        </div>
                    </div>

                    <div className="mt-8 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-6 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            className="px-6 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium shadow-md hover:shadow-lg transition-all flex items-center gap-2"
                        >
                            <Save size={18} />
                            Guardar Cliente
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
