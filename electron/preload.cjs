const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
    getProducts: (params) => ipcRenderer.invoke('get-products', params),
    createProduct: (product) => ipcRenderer.invoke('create-product', product),
    seedNationalVademecum: () => ipcRenderer.invoke('seed-national-vademecum'),
    getDashboardStats: () => ipcRenderer.invoke('get-dashboard-stats'),
    // Customers
    getCustomers: (filter) => ipcRenderer.invoke('get-customers', filter),
    createCustomer: (customer) => ipcRenderer.invoke('create-customer', customer),
    updateCustomer: (customer) => ipcRenderer.invoke('update-customer', customer),
    deleteCustomer: (id) => ipcRenderer.invoke('delete-customer', id),

    // Insurance Plans
    getInsurancePlans: (params) => ipcRenderer.invoke('get-insurance-plans', params),
    createInsurancePlan: (plan) => ipcRenderer.invoke('create-insurance-plan', plan),

    // Sales POS
    processSale: (saleData) => ipcRenderer.invoke('process-sale', saleData),
    getSales: (params) => ipcRenderer.invoke('get-sales', params),
    getSaleDetails: (saleId) => ipcRenderer.invoke('get-sale-details', saleId),

    // Online Validation & Settlements
    validatePrescription: (params) => ipcRenderer.invoke('validate-prescription', params),
    getInsuranceSettlements: () => ipcRenderer.invoke('get-insurance-settlements'),
    createInsuranceSettlement: (params) => ipcRenderer.invoke('create-insurance-settlement', params),
});
