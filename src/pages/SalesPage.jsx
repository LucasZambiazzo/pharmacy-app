import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, ShoppingCart, Plus, Minus, Trash2, UserCheck, 
  CreditCard, Banknote, ShieldCheck, CheckCircle2, AlertCircle, RefreshCw, X, QrCode, FileCheck 
} from 'lucide-react';

const DEMO_LOW_STOCK_OVERRIDES = {
  'Paracetamol 500mg Raffo x 20 comp.': 3,
  'Actron 600 Rápida Acción x 10 cáp.': 7,
  'Amoxidal Duo 875mg x 14 comp.': 2,
};

function applyDemoLowStock(items) {
  return (items || []).map((product) => {
    if (DEMO_LOW_STOCK_OVERRIDES[product.name] !== undefined) {
      return { ...product, stock: DEMO_LOW_STOCK_OVERRIDES[product.name] };
    }
    return product;
  });
}

export function SalesPage() {
  // Products state
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loadingProducts, setLoadingProducts] = useState(true);

  // Cart state
  const [cart, setCart] = useState([]);

  // Customers & Obra Social state
  const [customers, setCustomers] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerSearch, setCustomerSearch] = useState('');
  const [showCustomerDropdown, setShowCustomerDropdown] = useState(false);

  // Online Validation state
  const [rxInput, setRxInput] = useState('');
  const [isValidatingRx, setIsValidatingRx] = useState(false);
  const [validationResult, setValidationResult] = useState(null);
  const [showValidationBox, setShowValidationBox] = useState(false);

  // Insurance plans state for discount calculations
  const [insurancePlans, setInsurancePlans] = useState([]);

  // Payment state
  const [paymentMethod, setPaymentMethod] = useState('cash'); // 'cash', 'card', 'insurance'
  const [cashAmount, setCashAmount] = useState('');

  // Discount state
  const [discountType, setDiscountType] = useState('none');
  const [discountValue, setDiscountValue] = useState('');
  const [discountReason, setDiscountReason] = useState('');

  // Voucher/legal invoice metadata
  const [voucherType, setVoucherType] = useState('B');
  const [pointOfSale, setPointOfSale] = useState(1);
  const [voucherNumber, setVoucherNumber] = useState('');

  // UI / Modal state
  const [processing, setProcessing] = useState(false);
  const [lastSale, setLastSale] = useState(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const searchInputRef = useRef(null);

  // Load products & customers on mount
  useEffect(() => {
    loadProducts();
    loadCustomers();
    loadInsurancePlans();
  }, []);

  // Filter products when searchTerm changes
  useEffect(() => {
    loadProducts();
  }, [searchTerm]);

  async function loadProducts() {
    try {
      if (window.electronAPI) {
        const data = await window.electronAPI.getProducts({ search: searchTerm });
        setProducts(applyDemoLowStock(data));
      } else {
        // Demo mock data when running outside Electron
        setProducts(applyDemoLowStock([
          { id: 1, name: 'Paracetamol 500mg', barcode: '7791234567890', price: 850, stock: 45, droga_base: 'Paracetamol' },
          { id: 2, name: 'Ibuprofeno 600mg', barcode: '7791234567891', price: 1200, stock: 3, droga_base: 'Ibuprofeno' },
          { id: 3, name: 'Amoxidal 500mg Duo', barcode: '7791234567892', price: 3400, stock: 12, droga_base: 'Amoxicilina' },
          { id: 4, name: 'Sertal Compuesto', barcode: '7791234567893', price: 2100, stock: 0, droga_base: 'Propinox' },
        ]));
      }
    } catch (err) {
      console.error('Error loading products:', err);
    } finally {
      setLoadingProducts(false);
    }
  }

  async function loadCustomers() {
    try {
      if (window.electronAPI) {
        const data = await window.electronAPI.getCustomers();
        setCustomers(data);
      } else {
        setCustomers([
          { id: 1, name: 'Juan Pérez', dni: '35123456', insurance_plan_id: 1, insurance_plan_name: 'PAMI', insurance_number: '12345678' },
          { id: 2, name: 'María González', dni: '28987654', insurance_plan_id: 2, insurance_plan_name: 'OSDE', insurance_number: '98765432' },
        ]);
      }
    } catch (err) {
      console.error('Error loading customers:', err);
    }
  }

  async function loadInsurancePlans() {
    try {
      if (window.electronAPI) {
        const data = await window.electronAPI.getInsurancePlans();
        setInsurancePlans(data);
      } else {
        setInsurancePlans([
          { id: 1, name: 'PAMI', discount_rate: 40 },
          { id: 2, name: 'OSDE', discount_rate: 30 },
          { id: 3, name: 'SWISS MEDICAL', discount_rate: 35 },
        ]);
      }
    } catch (err) {
      console.error('Error loading insurance plans:', err);
    }
  }

  // Add item to cart
  const addToCart = (product) => {
    if (product.stock <= 0) {
      alert(`El producto "${product.name}" no tiene stock disponible.`);
      return;
    }

    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.product_id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) {
          alert(`No puedes agregar más unidades de "${product.name}". Stock máximo: ${product.stock}`);
          return prevCart;
        }
        return prevCart.map((item) =>
          item.product_id === product.id
            ? { ...item, quantity: item.quantity + 1, subtotal: (item.quantity + 1) * item.price }
            : item
        );
      } else {
        return [
          ...prevCart,
          {
            product_id: product.id,
            name: product.name,
            droga_base: product.droga_base,
            price: product.price,
            stock: product.stock,
            quantity: 1,
            subtotal: product.price,
          },
        ];
      }
    });
  };

  // Update item quantity
  const updateQuantity = (productId, delta) => {
    setCart((prevCart) =>
      prevCart
        .map((item) => {
          if (item.product_id === productId) {
            const newQty = item.quantity + delta;
            if (newQty > item.stock) {
              alert(`Stock máximo alcanzado (${item.stock} unidades).`);
              return item;
            }
            if (newQty <= 0) return null; // will filter out
            return { ...item, quantity: newQty, subtotal: newQty * item.price };
          }
          return item;
        })
        .filter(Boolean)
    );
  };

  // Remove item from cart
  const removeFromCart = (productId) => {
    setCart((prevCart) => prevCart.filter((item) => item.product_id !== productId));
  };

  // Calculate totals & discounts
  const grossTotal = cart.reduce((acc, item) => acc + item.subtotal, 0);

  const handleValidateOnline = async () => {
    if (!rxInput.trim()) {
      alert('Ingresa el N° de Receta, Código QR o DNI del afiliado.');
      return;
    }
    setIsValidatingRx(true);
    try {
      if (window.electronAPI) {
        const res = await window.electronAPI.validatePrescription({
          prescription_number: rxInput.trim(),
          patient_dni: rxInput.trim(),
        });
        if (res && res.success) {
          setValidationResult(res);
          setPaymentMethod('insurance');
        } else {
          alert('Error en la validación online: ' + (res?.error || 'Rechazado'));
        }
      } else {
        const mockAuth = `AUT-${Math.floor(100000 + Math.random() * 900000)}`;
        setValidationResult({
          success: true,
          validated: true,
          authorization_number: mockAuth,
          prescription_number: rxInput.trim(),
          insurance_name: 'PAMI (Validación 100%)',
          discount_rate: 100,
          doctor_name: 'Dr. Roberto M. Gómez',
          doctor_license: 'M.N. 84.521',
          message: `Validada OK en línea (Autorización ${mockAuth})`,
        });
        setPaymentMethod('insurance');
      }
    } catch (err) {
      console.error('Error validating prescription online:', err);
    } finally {
      setIsValidatingRx(false);
    }
  };

  // Determine discount rate
  let discountRate = 0;
  let insuranceName = '';

  if (validationResult && validationResult.validated) {
    discountRate = validationResult.discount_rate || 40;
    insuranceName = validationResult.insurance_name || 'Obra Social (Validada Online)';
  } else if (selectedCustomer && selectedCustomer.insurance_plan_id) {
    const plan = insurancePlans.find((p) => p.id === selectedCustomer.insurance_plan_id);
    if (plan) {
      discountRate = plan.discount_rate || 0;
      insuranceName = plan.name;
    } else if (selectedCustomer.insurance_plan_name) {
      insuranceName = selectedCustomer.insurance_plan_name;
    }
  }

  const insuranceDiscountAmount = (grossTotal * discountRate) / 100;
  const manualDiscountAmount = discountType === 'percent'
    ? Math.min(grossTotal, ((Number(discountValue) || 0) / 100) * grossTotal)
    : discountType === 'fixed'
      ? Math.min(grossTotal, Number(discountValue) || 0)
      : 0;
  const netTotal = grossTotal - insuranceDiscountAmount - manualDiscountAmount;

  // Change calculation for cash payments
  const cashNum = parseFloat(cashAmount) || 0;
  const changeAmount = cashNum >= netTotal ? cashNum - netTotal : 0;

  // Select customer handler
  const handleSelectCustomer = (customer) => {
    setSelectedCustomer(customer);
    setShowCustomerDropdown(false);
    setCustomerSearch('');
  };

  // Process checkout
  const handleCheckout = async () => {
    if (cart.length === 0) return;

    if (paymentMethod === 'cash' && cashAmount !== '' && cashNum < netTotal) {
      alert(`El monto ingresado ($${cashNum.toFixed(2)}) es menor al total a pagar ($${netTotal.toFixed(2)}).`);
      return;
    }

    // Validate voucher / comprobante fields before processing
    if (!voucherType || !pointOfSale || Number(pointOfSale) <= 0) {
      alert('Completa los datos de comprobante: tipo y punto de venta.');
      return;
    }

    setProcessing(true);

    const salePayload = {
      customer_id: selectedCustomer ? selectedCustomer.id : null,
      payment_method: paymentMethod,
      total: netTotal,
      items: cart.map((item) => ({
        product_id: item.product_id,
        quantity: item.quantity,
        price: item.price,
        subtotal: item.subtotal,
      })),
      voucher_type: voucherType,
      point_of_sale: pointOfSale,
      voucher_number: voucherNumber ? Number(voucherNumber) : null,
      discount_type: discountType,
      discount_value: discountType === 'none' ? 0 : Number(discountValue || 0),
      discount_reason: discountReason.trim() || null,
    };

    try {
      if (window.electronAPI) {
        const res = await window.electronAPI.processSale(salePayload);
        if (res.success) {
          setLastSale({
            id: res.saleId,
            date: new Date().toLocaleString(),
            customer: selectedCustomer,
            paymentMethod,
            items: [...cart],
            grossTotal,
            discountAmount: insuranceDiscountAmount,
            manualDiscountAmount,
            discountRate,
            netTotal,
            cashAmount: cashNum,
            changeAmount,
            voucher_type: res.voucher?.voucher_type,
            point_of_sale: res.voucher?.point_of_sale,
            voucher_number: res.voucher?.voucher_number,
            voucher_cae: res.voucher?.voucher_cae,
            voucher_cae_expiry: res.voucher?.voucher_cae_expiry,
          });
          setShowSuccessModal(true);

          setCart([]);
          setSelectedCustomer(null);
          setCashAmount('');
          setDiscountType('none');
          setDiscountValue('');
          setDiscountReason('');
        } else {
          alert('Error al registrar la venta: ' + res.error);
        }
      }
    } catch (err) {
      console.error('Error during checkout:', err);
      alert('Ocurrió un error inesperado al procesar la venta.');
    } finally {
      setProcessing(false);
    }
  };

  // Filtered products for instant search matching (name, barcode, droga_base)
  const filteredProducts = products.filter((product) => {
    if (!searchTerm || !searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase().trim();
    return (
      (product.name && product.name.toLowerCase().includes(term)) ||
      (product.barcode && product.barcode.toLowerCase().includes(term)) ||
      (product.droga_base && product.droga_base.toLowerCase().includes(term))
    );
  });

  // Filtered customers for search dropdown
  const filteredCustomers = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(customerSearch.toLowerCase()) ||
      (c.dni && c.dni.includes(customerSearch))
  );

  return (
    <div className="p-6 h-[calc(100vh-2rem)] flex flex-col gap-6">
      {/* Header */}
      <header className="flex justify-between items-center shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <ShoppingCart className="text-blue-600 dark:text-blue-400" size={28} />
            Punto de Venta (POS)
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Escanea o busca productos para registrar la venta
          </p>
        </div>

        {/* Quick Stats or Status */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              loadProducts();
              loadCustomers();
            }}
            className="flex items-center gap-2 px-3 py-2 text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors cursor-pointer"
          >
            <RefreshCw size={16} />
            <span>Actualizar</span>
          </button>
        </div>
      </header>

      {/* Main Split Layout */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-0">
        
        {/* Left Column: Product Search & Catalog (7 cols) */}
        <div className="lg:col-span-7 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 flex flex-col min-h-0 shadow-sm">
          {/* Search Bar */}
          <div className="relative mb-4 shrink-0">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Buscar por medicamento, droga o código de barras..."
              className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-base"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              autoFocus
            />
          </div>

          {/* Products List Grid */}
          <div className="flex-1 overflow-y-auto pr-1 space-y-2">
            {loadingProducts ? (
              <div className="p-8 text-center text-gray-400">Cargando inventario...</div>
            ) : filteredProducts.length === 0 ? (
              <div className="p-12 text-center text-gray-400 flex flex-col items-center gap-2">
                <AlertCircle size={32} />
                <p>No se encontraron productos coincidentes.</p>
              </div>
            ) : (
              filteredProducts.map((product) => {
                const inCart = cart.find((item) => item.product_id === product.id);
                const isOutOfStock = product.stock <= 0;

                return (
                  <div
                    key={product.id}
                    className={`flex items-center justify-between p-3.5 rounded-xl border transition-all duration-150 ${
                      isOutOfStock
                        ? 'bg-gray-50 dark:bg-gray-900/30 border-gray-200 dark:border-gray-800 opacity-60'
                        : 'bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600 hover:shadow-md'
                    }`}
                  >
                    <div className="flex-1 min-w-0 pr-4">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-gray-900 dark:text-gray-100 truncate">
                          {product.name}
                        </span>
                        {product.droga_base && (
                          <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 shrink-0">
                            {product.droga_base}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400 mt-1">
                        <span>Cód: <span className="font-mono">{product.barcode || 'N/A'}</span></span>
                        <span className={`font-semibold ${product.stock <= product.min_stock ? 'text-red-500' : 'text-gray-600 dark:text-gray-300'}`}>
                          Stock: {product.stock} un.
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <div className="text-right">
                        <span className="text-lg font-bold text-gray-900 dark:text-gray-100">
                          ${product.price.toFixed(2)}
                        </span>
                      </div>

                      <button
                        onClick={() => addToCart(product)}
                        disabled={isOutOfStock}
                        className={`flex items-center gap-1 px-3.5 py-2 rounded-lg font-medium text-sm transition-all cursor-pointer ${
                          isOutOfStock
                            ? 'bg-gray-200 dark:bg-gray-700 text-gray-400 cursor-not-allowed'
                            : inCart
                            ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 hover:bg-blue-200'
                            : 'bg-blue-600 text-white hover:bg-blue-700 shadow-sm hover:shadow'
                        }`}
                      >
                        <Plus size={16} />
                        <span>{inCart ? `(${inCart.quantity})` : 'Agregar'}</span>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Cart & Checkout (5 cols) */}
        <div className="lg:col-span-5 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 flex flex-col min-h-0 shadow-sm">
          
          {/* Customer Selection Section */}
          <div className="mb-4 pb-4 border-b border-gray-100 dark:border-gray-700 shrink-0 relative">
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2">
              Cliente & Obra Social
            </label>

            {selectedCustomer ? (
              <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-600 text-white rounded-lg">
                    <UserCheck size={18} />
                  </div>
                  <div>
                    <div className="font-medium text-gray-900 dark:text-gray-100 text-sm">
                      {selectedCustomer.name}
                    </div>
                    <div className="text-xs text-blue-700 dark:text-blue-300">
                      {insuranceName ? (
                        <span className="font-semibold">{insuranceName} ({discountRate}% Desc.)</span>
                      ) : (
                        'Sin Obra Social'
                      )}
                      {selectedCustomer.dni && ` - DNI: ${selectedCustomer.dni}`}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedCustomer(null)}
                  className="p-1 text-gray-400 hover:text-red-500 rounded-lg hover:bg-white dark:hover:bg-gray-800 transition-colors"
                  title="Remover cliente"
                >
                  <X size={18} />
                </button>
              </div>
            ) : (
              <div>
                <input
                  type="text"
                  placeholder="Buscar cliente por nombre o DNI..."
                  className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 outline-none focus:ring-2 focus:ring-blue-500"
                  value={customerSearch}
                  onChange={(e) => {
                    setCustomerSearch(e.target.value);
                    setShowCustomerDropdown(true);
                  }}
                  onFocus={() => setShowCustomerDropdown(true)}
                />

                {showCustomerDropdown && customerSearch.trim() !== '' && (
                  <div className="absolute left-0 right-0 top-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg max-h-48 overflow-y-auto z-20">
                    {filteredCustomers.length === 0 ? (
                      <div className="p-3 text-xs text-gray-400 text-center">No hay clientes coincidentes</div>
                    ) : (
                      filteredCustomers.map((c) => (
                        <button
                          key={c.id}
                          onClick={() => handleSelectCustomer(c)}
                          className="w-full text-left p-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 flex justify-between items-center text-xs border-b last:border-0 border-gray-100 dark:border-gray-700 cursor-pointer"
                        >
                          <div>
                            <div className="font-medium text-gray-900 dark:text-gray-100">{c.name}</div>
                            <div className="text-gray-500">DNI: {c.dni || 'N/A'}</div>
                          </div>
                          {c.insurance_plan_name && (
                            <span className="px-2 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded font-medium">
                              {c.insurance_plan_name}
                            </span>
                          )}
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Online E-RX Validation Section */}
            <div className="mt-3">
              {validationResult && validationResult.validated ? (
                <div className="p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl text-xs space-y-1">
                  <div className="flex justify-between items-center font-bold text-green-700 dark:text-green-300">
                    <span className="flex items-center gap-1.5">
                      <FileCheck size={16} /> Receta Validada En Línea
                    </span>
                    <button
                      onClick={() => setValidationResult(null)}
                      className="text-gray-400 hover:text-red-500"
                    >
                      <X size={14} />
                    </button>
                  </div>
                  <div className="text-gray-700 dark:text-gray-300">
                    N° Autorización: <span className="font-mono font-bold">{validationResult.authorization_number}</span>
                  </div>
                  <div className="text-gray-500">
                    {validationResult.insurance_name} • Prescriptor: {validationResult.doctor_name || 'Dr. Médico'}
                  </div>
                </div>
              ) : (
                <div>
                  <button
                    onClick={() => setShowValidationBox(!showValidationBox)}
                    className="w-full flex items-center justify-between px-3 py-2 bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300 rounded-xl text-xs font-semibold hover:bg-purple-100 transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <QrCode size={16} />
                      Validar Receta Electrónica / QR en Línea
                    </span>
                    <span className="text-[10px] bg-purple-200 dark:bg-purple-800 px-2 py-0.5 rounded-full font-bold">IMED / PAMI / OSDE</span>
                  </button>

                  {showValidationBox && (
                    <div className="mt-2 p-3 bg-gray-50 dark:bg-gray-900/60 rounded-xl border border-gray-200 dark:border-gray-700 space-y-2">
                      <div className="text-[11px] font-semibold text-gray-500 uppercase">Validador de Recetas Médicas</div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Escanea QR o N° Receta / DNI..."
                          className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 outline-none"
                          value={rxInput}
                          onChange={(e) => setRxInput(e.target.value)}
                        />
                        <button
                          onClick={handleValidateOnline}
                          disabled={isValidatingRx}
                          className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-semibold shrink-0 cursor-pointer"
                        >
                          {isValidatingRx ? 'Validando...' : 'Validar'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Cart Header */}
          <div className="flex justify-between items-center mb-2 shrink-0">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Detalle de Venta ({cart.reduce((a, b) => a + b.quantity, 0)} ítems)
            </h2>
            {cart.length > 0 && (
              <button
                onClick={() => setCart([])}
                className="text-xs text-red-500 hover:text-red-700 font-medium cursor-pointer"
              >
                Vaciar Carrito
              </button>
            )}
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto pr-1 space-y-2 mb-4">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-gray-400 gap-2">
                <ShoppingCart size={36} className="text-gray-300 dark:text-gray-600" />
                <p className="text-sm">El carrito está vacío</p>
              </div>
            ) : (
              cart.map((item) => (
                <div
                  key={item.product_id}
                  className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900/40 rounded-xl border border-gray-100 dark:border-gray-700"
                >
                  <div className="flex-1 min-w-0 pr-2">
                    <div className="font-medium text-sm text-gray-900 dark:text-gray-100 truncate">
                      {item.name}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      ${item.price.toFixed(2)} x {item.quantity}
                    </div>
                  </div>

                  {/* Quantity Controls */}
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="flex items-center border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800">
                      <button
                        onClick={() => updateQuantity(item.product_id, -1)}
                        className="p-1 text-gray-500 hover:text-gray-700 dark:hover:text-gray-200 cursor-pointer"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="px-2 text-xs font-semibold min-w-[20px] text-center">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.product_id, 1)}
                        className="p-1 text-gray-500 hover:text-gray-700 dark:hover:text-gray-200 cursor-pointer"
                      >
                        <Plus size={14} />
                      </button>
                    </div>

                    <span className="font-bold text-sm text-gray-900 dark:text-gray-100 min-w-[60px] text-right">
                      ${item.subtotal.toFixed(2)}
                    </span>

                    <button
                      onClick={() => removeFromCart(item.product_id)}
                      className="p-1 text-gray-400 hover:text-red-500 transition-colors cursor-pointer"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Payment Method & Totals Footer */}
          <div className="pt-4 border-t border-gray-100 dark:border-gray-700 shrink-0 space-y-4">
            
            {/* Payment Method Selector */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2">
                Método de Pago
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => setPaymentMethod('cash')}
                  className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                    paymentMethod === 'cash'
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                      : 'bg-gray-50 dark:bg-gray-900 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Banknote size={16} />
                  <span>Efectivo</span>
                </button>

                <button
                  onClick={() => setPaymentMethod('card')}
                  className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                    paymentMethod === 'card'
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                      : 'bg-gray-50 dark:bg-gray-900 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <CreditCard size={16} />
                  <span>Tarjeta</span>
                </button>

                <button
                  onClick={() => setPaymentMethod('insurance')}
                  className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                    paymentMethod === 'insurance'
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                      : 'bg-gray-50 dark:bg-gray-900 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <ShieldCheck size={16} />
                  <span>Obra Social</span>
                </button>
              </div>
            </div>

            {/* Discount Controls */}
            {cart.length > 0 && (
              <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 p-3 space-y-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Descuento adicional
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={discountType}
                    onChange={(e) => {
                      setDiscountType(e.target.value);
                      if (e.target.value === 'none') setDiscountValue('');
                    }}
                    className="px-2 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                  >
                    <option value="none">Sin descuento</option>
                    <option value="percent">Porcentaje</option>
                    <option value="fixed">Monto fijo</option>
                  </select>
                  <input
                    type="number"
                    min="0"
                    step={discountType === 'percent' ? '1' : '0.01'}
                    placeholder={discountType === 'percent' ? '10' : '500'}
                    value={discountValue}
                    onChange={(e) => setDiscountValue(e.target.value)}
                    disabled={discountType === 'none'}
                    className="px-2 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 disabled:opacity-60"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Motivo del descuento (opcional)"
                  value={discountReason}
                  onChange={(e) => setDiscountReason(e.target.value)}
                  className="w-full px-2 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                />
              </div>
            )}

            {/* Cash change calculator */}
            {paymentMethod === 'cash' && cart.length > 0 && (
              <div className="flex items-center justify-between bg-gray-50 dark:bg-gray-900/50 p-3 rounded-xl border border-gray-200 dark:border-gray-700">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-gray-600 dark:text-gray-300">Paga con: $</span>
                  <input
                    type="number"
                    placeholder="0.00"
                    className="w-24 px-2 py-1 text-sm rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 font-semibold"
                    value={cashAmount}
                    onChange={(e) => setCashAmount(e.target.value)}
                  />
                </div>
                <div className="text-right">
                  <span className="text-xs text-gray-500 block">Vuelto:</span>
                  <span className="font-bold text-sm text-green-600 dark:text-green-400">
                    ${changeAmount.toFixed(2)}
                  </span>
                </div>
              </div>
            )}

            {/* Financial Summary */}
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-gray-500 dark:text-gray-400">
                <span>Subtotal Bruto:</span>
                <span>${grossTotal.toFixed(2)}</span>
              </div>
              {insuranceDiscountAmount > 0 && (
                <div className="flex justify-between text-green-600 dark:text-green-400 font-medium">
                  <span>Descuento Obra Social ({discountRate}%):</span>
                  <span>-${insuranceDiscountAmount.toFixed(2)}</span>
                </div>
              )}
              {manualDiscountAmount > 0 && (
                <div className="flex justify-between text-amber-600 dark:text-amber-400 font-medium">
                  <span>Descuento adicional:</span>
                  <span>-${manualDiscountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between items-center pt-2 text-lg font-bold text-gray-900 dark:text-white border-t border-gray-200 dark:border-gray-700">
                <span>Total a Cobrar:</span>
                <span className="text-2xl text-blue-600 dark:text-blue-400">
                  ${netTotal.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Submit Button */}
            <button
              onClick={handleCheckout}
              disabled={cart.length === 0 || processing}
              className={`w-full py-3.5 px-4 rounded-xl font-bold text-base flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer ${
                cart.length === 0 || processing
                  ? 'bg-gray-300 dark:bg-gray-700 text-gray-500 cursor-not-allowed shadow-none'
                  : 'bg-green-600 hover:bg-green-700 text-white hover:shadow-lg'
              }`}
            >
              {processing ? (
                <span>Procesando venta...</span>
              ) : (
                <>
                  <CheckCircle2 size={22} />
                  <span>Cobrar ${netTotal.toFixed(2)}</span>
                </>
              )}
            </button>

          </div>
        </div>
      </div>

      {/* Success Modal / Ticket Summary */}
      {showSuccessModal && lastSale && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-100 dark:border-gray-700 animate-in fade-in zoom-in-95">
            <div className="text-center mb-6">
              <div className="w-14 h-14 bg-green-100 dark:bg-green-900/40 text-green-600 dark:text-green-400 rounded-full flex items-center justify-center mx-auto mb-3">
                <CheckCircle2 size={36} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">¡Venta Exitosa!</h3>
              <p className="text-sm text-gray-500">Ticket N° #{lastSale.id} - {lastSale.date}</p>
            </div>

            <div className="bg-gray-50 dark:bg-gray-900/50 p-4 rounded-xl space-y-3 mb-6 border border-gray-200 dark:border-gray-700 text-sm">
              <div className="flex justify-between text-gray-600 dark:text-gray-300">
                <span>Cliente:</span>
                <span className="font-semibold">{lastSale.customer ? lastSale.customer.name : 'Consumidor Final'}</span>
              </div>
              <div className="grid grid-cols-2 gap-3 text-gray-600 dark:text-gray-300 text-xs">
                <div>
                  <div className="font-semibold">Comprobante</div>
                  <div>{lastSale.voucher_type || 'B'} - {lastSale.point_of_sale || 1}-{lastSale.voucher_number || '***'}</div>
                </div>
                <div>
                  <div className="font-semibold">CAE</div>
                  <div>{lastSale.voucher_cae || 'Pendiente'}</div>
                </div>
              </div>
              {lastSale.voucher_cae_expiry && (
                <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
                  <span>CAE vence:</span>
                  <span>{new Date(lastSale.voucher_cae_expiry).toLocaleDateString()}</span>
                </div>
              )}
              <div className="flex justify-between text-gray-600 dark:text-gray-300">
                <span>Método de Pago:</span>
                <span className="font-semibold capitalize">{lastSale.paymentMethod}</span>
              </div>
              <div className="border-t border-gray-200 dark:border-gray-700 pt-2 space-y-1">
                {lastSale.items.map((item) => (
                  <div key={item.product_id} className="flex justify-between text-xs text-gray-500">
                    <span>{item.name} (x{item.quantity})</span>
                    <span>${item.subtotal.toFixed(2)}</span>
                  </div>
                ))}
              </div>
              {lastSale.discountAmount > 0 && (
                <div className="flex justify-between text-xs text-green-600 font-semibold border-t border-gray-200 dark:border-gray-700 pt-1">
                  <span>Descuento Obra Social:</span>
                  <span>-${lastSale.discountAmount.toFixed(2)}</span>
                </div>
              )}
              {lastSale.manualDiscountAmount > 0 && (
                <div className="flex justify-between text-xs text-amber-600 font-semibold border-t border-gray-200 dark:border-gray-700 pt-1">
                  <span>Descuento adicional:</span>
                  <span>-${lastSale.manualDiscountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-bold text-gray-900 dark:text-white border-t border-gray-200 dark:border-gray-700 pt-2">
                <span>Total Pagado:</span>
                <span className="text-blue-600 dark:text-blue-400">${lastSale.netTotal.toFixed(2)}</span>
              </div>
              {lastSale.paymentMethod === 'cash' && lastSale.cashAmount > 0 && (
                <div className="flex justify-between text-xs text-gray-500 pt-1">
                  <span>Vuelto Entregado:</span>
                  <span className="font-semibold">${lastSale.changeAmount.toFixed(2)}</span>
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowSuccessModal(false)}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold shadow-md transition-all cursor-pointer"
              >
                Nueva Venta
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
