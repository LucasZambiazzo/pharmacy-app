import React from 'react';
import { Package, ShoppingCart, Users, Truck, Settings, BarChart3, LogOut, History, ShieldCheck, DollarSign } from 'lucide-react';

const menuItems = [
    { id: 'dashboard', label: 'Inicio', icon: BarChart3 },
    { id: 'products', label: 'Inventario', icon: Package },
    { id: 'sales', label: 'Ventas (POS)', icon: ShoppingCart },
    { id: 'sales-history', label: 'Historial Ventas', icon: History },
    { id: 'insurance', label: 'Obras Sociales', icon: ShieldCheck },
    { id: 'customers', label: 'Clientes', icon: Users },
    { id: 'cash-register', label: 'Caja', icon: DollarSign },
    { id: 'reports', label: 'Reportes', icon: BarChart3 },
    { id: 'suppliers', label: 'Proveedores', icon: Truck },
    { id: 'settings', label: 'Configuración', icon: Settings },
];

export function Sidebar({ currentView, onViewChange }) {
    return (
        <aside className="w-64 min-w-[16rem] shrink-0 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col h-screen transition-colors duration-300">
            <div className="px-5 py-5 flex items-center gap-3 border-b border-gray-200 dark:border-gray-700 shrink-0">
                <div className="w-9 h-9 min-w-[36px] shrink-0 bg-blue-600 rounded-xl flex items-center justify-center shadow-sm">
                    <span className="text-white font-bold text-lg leading-none">F</span>
                </div>
                <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-teal-500 bg-clip-text text-transparent truncate leading-normal">
                    FarmaSys
                </span>
            </div>

            <nav className="flex-1 overflow-y-auto py-4">
                <ul className="space-y-1 px-3">
                    {menuItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = currentView === item.id;

                        // Safety check for Icon
                        if (!Icon) return null;

                        return (
                            <li key={item.id}>
                                <button
                                    onClick={() => onViewChange(item.id)}
                                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group
                    ${isActive
                                            ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 font-medium shadow-sm'
                                            : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/50 hover:text-gray-900 dark:hover:text-gray-200'
                                        }`}
                                >
                                    <Icon size={20} className={isActive ? 'text-blue-600 dark:text-blue-400' : 'text-gray-400 group-hover:text-gray-600 dark:text-gray-500 dark:group-hover:text-gray-300'} />
                                    {item.label}
                                </button>
                            </li>
                        );
                    })}
                </ul>
            </nav>

            <div className="p-4 border-t border-gray-200 dark:border-gray-700">
                <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                    <LogOut size={20} />
                    <span>Cerrar Sesión</span>
                </button>
            </div>
        </aside>
    );
}
