import React, { useState, useEffect } from 'react';
import { Search, Plus, Filter, MoreVertical, AlertCircle, Database, AlertTriangle } from 'lucide-react';
import { ProductModal } from '../components/ProductModal';

const MOCK_NATIONAL_VADEMECUM = [
    { id: 1, name: "Actron 600 Rápida Acción x 10 cáp.", barcode: "7791234560010", price: 1850, stock: 40, min_stock: 10, droga_base: "Ibuprofeno 600mg", description: "Analgésico y antiinflamatorio capsulas blandas" },
    { id: 2, name: "Amoxidal Duo 875mg x 14 comp.", barcode: "7791234560027", price: 4200, stock: 25, min_stock: 5, droga_base: "Amoxicilina 875mg", description: "Antibiótico de amplio espectro" },
    { id: 3, name: "Paracetamol 500mg Raffo x 20 comp.", barcode: "7791234560034", price: 950, stock: 60, min_stock: 15, droga_base: "Paracetamol 500mg", description: "Analgésico y antipirético" },
    { id: 4, name: "Tafirol 1g x 10 comp.", barcode: "7791234560041", price: 1400, stock: 50, min_stock: 10, droga_base: "Paracetamol 1000mg", description: "Alivio del dolor intenso y fiebre" },
    { id: 5, name: "Sertal Compuesto x 10 comp.", barcode: "7791234560058", price: 2300, stock: 30, min_stock: 5, droga_base: "Propinox + Clonixinato de Lisina", description: "Antiespasmódico y analgésico abdominal" },
    { id: 6, name: "Buscapina Fem x 10 comp.", barcode: "7791234560065", price: 2100, stock: 35, min_stock: 8, droga_base: "Hioscina + Paracetamol", description: "Alivio rápido de dolores menstruales y espasmos" },
    { id: 7, name: "Alplax 0.5mg x 30 comp.", barcode: "7791234560072", price: 3100, stock: 18, min_stock: 5, droga_base: "Alprazolam 0.5mg", description: "Ansiolítico benzodiazepínico" },
    { id: 8, name: "Losartan 50mg Montpellier x 30 comp.", barcode: "7791234560089", price: 3800, stock: 45, min_stock: 10, droga_base: "Losartan Potásico 50mg", description: "Antihipertensivo antagonista receptor AT1" },
    { id: 9, name: "Enalapril 10mg Roemmers x 30 comp.", barcode: "7791234560096", price: 2900, stock: 50, min_stock: 10, droga_base: "Enalapril 10mg", description: "Antihipertensivo inhibidor de la ECA" },
    { id: 10, name: "Omeprazol 20mg Bagó x 28 cáp.", barcode: "7791234560102", price: 3400, stock: 40, min_stock: 10, droga_base: "Omeprazol 20mg", description: "Inhibidor de la bomba de protones, antiácido" },
    { id: 11, name: "Atorvastatina 20mg Gador x 30 comp.", barcode: "7791234560119", price: 4900, stock: 22, min_stock: 5, droga_base: "Atorvastatina 20mg", description: "Hipolipemiante estatinas para el colesterol" },
    { id: 12, name: "Metformina 850mg Baliarda x 60 comp.", barcode: "7791234560126", price: 3600, stock: 30, min_stock: 8, droga_base: "Metformina Clorhidrato 850mg", description: "Antidiabético oral para la diabetes Tipo 2" },
    { id: 13, name: "Ibupirac 400mg x 20 comp.", barcode: "7791234560133", price: 1600, stock: 55, min_stock: 12, droga_base: "Ibuprofeno 400mg", description: "Analgésico, antiinflamatorio y febrífugo" },
    { id: 14, name: "Bayaspirina 500mg x 20 comp.", barcode: "7791234560140", price: 1250, stock: 70, min_stock: 15, droga_base: "Ácido Acetilsalicílico 500mg", description: "Analgésico para dolores de cabeza y corporales" },
    { id: 15, name: "Optamox Duo 1g x 14 comp.", barcode: "7791234560157", price: 5400, stock: 15, min_stock: 5, droga_base: "Amoxicilina + Ácido Clavulánico", description: "Antibiótico reforzado para infecciones resistentes" }
];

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

export function ProductsPage() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);

    const lowStockCount = products.filter((product) => (product.stock ?? 0) <= (product.min_stock ?? 0)).length;

    // Fetch products
    useEffect(() => {
        loadProducts();
    }, [searchTerm]);

    async function loadProducts() {
        try {
            if (window.electronAPI) {
                const data = await window.electronAPI.getProducts({ search: searchTerm });
                setProducts(applyDemoLowStock(data || []));
            } else {
                // Browser fallback
                if (!searchTerm.trim()) {
                    setProducts(applyDemoLowStock(MOCK_NATIONAL_VADEMECUM));
                } else {
                    const term = searchTerm.toLowerCase().trim();
                    setProducts(applyDemoLowStock(MOCK_NATIONAL_VADEMECUM.filter(p => 
                        p.name.toLowerCase().includes(term) ||
                        (p.droga_base && p.droga_base.toLowerCase().includes(term)) ||
                        (p.barcode && p.barcode.includes(term))
                    )));
                }
            }
        } catch (err) {
            console.error("Failed to load products", err);
        } finally {
            setLoading(false);
        }
    }

    async function handleSeedVademecum() {
        try {
            if (window.electronAPI) {
                const res = await window.electronAPI.seedNationalVademecum();
                if (res && res.success) {
                    alert(`¡Vademécum cargado con éxito! (${res.addedCount} medicamentos agregados)`);
                    loadProducts();
                }
            } else {
                setProducts(MOCK_NATIONAL_VADEMECUM);
                alert("Vademécum cargado en vista previa (25+ medicamentos)");
            }
        } catch (e) {
            console.error(e);
        }
    }

    async function handleSaveProduct(productData) {
        try {
            if (window.electronAPI) {
                const result = await window.electronAPI.createProduct(productData);
                if (result.success) {
                    setIsModalOpen(false);
                    loadProducts();
                } else {
                    alert('Error al guardar: ' + result.error);
                }
            } else {
                setProducts(prev => [{ id: Date.now(), ...productData }, ...prev]);
                setIsModalOpen(false);
            }
        } catch (err) {
            console.error("Error saving product:", err);
            alert("Error inesperado al guardar el producto");
        }
    }

    return (
        <div className="p-8 h-full flex flex-col">
            <header className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Inventario de Medicamentos</h1>
                    <p className="text-gray-500 dark:text-gray-400">Gestiona el stock, drogas base y vademécum nacional</p>
                </div>
                <div className="flex gap-3 items-center">
                    <span className="hidden md:inline-flex items-center gap-2 px-3 py-2 rounded-full bg-amber-100 text-amber-700 text-sm font-medium">
                        <AlertTriangle size={16} />
                        {lowStockCount} con stock bajo
                    </span>
                    <button
                        onClick={handleSeedVademecum}
                        className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2.5 rounded-lg shadow-sm transition-all cursor-pointer text-sm font-semibold"
                        title="Cargar Vademécum Nacional de medicamentos de farmacia"
                    >
                        <Database size={18} />
                        <span>Cargar Vademécum Nacional (+25)</span>
                    </button>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg shadow-sm transition-all hover:shadow-md cursor-pointer text-sm font-semibold"
                    >
                        <Plus size={18} />
                        <span>Nuevo Producto</span>
                    </button>
                </div>
            </header>

            {/* Search and Filters */}
            <div className="flex gap-4 mb-6">
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    <input
                        type="text"
                        placeholder="Buscar por nombre, droga o código..."
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors cursor-pointer">
                    <Filter size={18} />
                    <span>Filtros</span>
                </button>
            </div>

            {/* Table */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 flex-1 overflow-hidden flex flex-col">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                                <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Producto</th>
                                <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Código</th>
                                <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Droga / Categoría</th>
                                <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Stock</th>
                                <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Precio</th>
                                <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-center">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                            {loading ? (
                                <tr>
                                    <td colSpan="6" className="p-8 text-center text-gray-400">Cargando inventario...</td>
                                </tr>
                            ) : products.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="p-12 text-center text-gray-400">
                                        <div className="flex flex-col items-center gap-3">
                                            <div className="p-4 bg-gray-100 dark:bg-gray-700/50 rounded-full">
                                                <AlertCircle size={32} />
                                            </div>
                                            <p>No se encontraron productos.</p>
                                            <span className="text-sm">Prueba agregar un nuevo medicamento.</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                products.map((product) => (
                                    <tr key={product.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                                        <td className="p-4">
                                            <div className="font-medium text-gray-900 dark:text-gray-100">{product.name}</div>
                                            <div className="text-sm text-gray-500 truncate max-w-[200px]">{product.description || '-'}</div>
                                        </td>
                                        <td className="p-4 text-sm text-gray-500 font-mono">{product.barcode || 'N/A'}</td>
                                        <td className="p-4">
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                                                {product.droga_base || 'General'}
                                            </span>
                                        </td>
                                        <td className="p-4 text-right">
                                            <div className={`font-semibold ${product.stock <= product.min_stock ? 'text-red-600' : 'text-gray-700 dark:text-gray-300'}`}>
                                                {product.stock}
                                            </div>
                                            {product.stock <= product.min_stock && (
                                                <div className="mt-1 inline-flex items-center gap-1 text-xs text-red-600 font-medium">
                                                    <AlertTriangle size={12} />
                                                    Stock bajo
                                                </div>
                                            )}
                                        </td>
                                        <td className="p-4 text-right font-medium text-gray-900 dark:text-gray-100">
                                            ${product.price.toFixed(2)}
                                        </td>
                                        <td className="p-4 text-center">
                                            <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-lg transition-colors text-gray-400 hover:text-gray-600 cursor-pointer">
                                                <MoreVertical size={18} />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
            <ProductModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={handleSaveProduct}
            />
        </div>
    );
}
