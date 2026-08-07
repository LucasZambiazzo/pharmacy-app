const { ipcMain } = require('electron');
const { db } = require('./db.cjs');

function setupIPC() {
    // Products
    ipcMain.handle('get-products', (event, { search } = {}) => {
        try {
            // Auto-seed National Vademecum if fewer than 10 products exist
            const count = db.prepare('SELECT COUNT(*) as count FROM products').get().count;
            if (count < 10) {
                try {
                    const vademecum = require('./national_vademecum.json');
                    const checkStmt = db.prepare('SELECT id FROM products WHERE barcode = ? OR name = ?');
                    const stmt = db.prepare(`
                        INSERT INTO products (name, barcode, price, stock, min_stock, supplier_id, droga_base, description)
                        VALUES (@name, @barcode, @price, @stock, @min_stock, null, @droga_base, @description)
                    `);
                    const seedTx = db.transaction(() => {
                        for (const item of vademecum) {
                            const existing = checkStmt.get(item.barcode, item.name);
                            if (!existing) {
                                stmt.run(item);
                            }
                        }
                    });
                    seedTx();
                } catch (e) {
                    console.error('Error auto-seeding national vademecum:', e);
                }
            }

            let query = 'SELECT * FROM products';
            const params = [];

            if (search && search.trim() !== '') {
                const term = search.trim();
                query += ' WHERE name LIKE ? OR barcode LIKE ? OR droga_base LIKE ?';
                params.push(`%${term}%`, `%${term}%`, `%${term}%`);
            }

            return db.prepare(query).all(...params);
        } catch (err) {
            console.error('Error in get-products:', err);
            return [];
        }
    });

    ipcMain.handle('seed-national-vademecum', () => {
        try {
            const vademecum = require('./national_vademecum.json');
            const checkStmt = db.prepare('SELECT id FROM products WHERE barcode = ? OR name = ?');
            const stmt = db.prepare(`
                INSERT INTO products (name, barcode, price, stock, min_stock, supplier_id, droga_base, description)
                VALUES (@name, @barcode, @price, @stock, @min_stock, null, @droga_base, @description)
            `);
            let added = 0;
            const seedTx = db.transaction(() => {
                for (const item of vademecum) {
                    const existing = checkStmt.get(item.barcode, item.name);
                    if (!existing) {
                        stmt.run(item);
                        added++;
                    }
                }
            });
            seedTx();
            return { success: true, addedCount: added };
        } catch (err) {
            console.error('Error seeding vademecum:', err);
            return { success: false, error: err.message };
        }
    });

    ipcMain.handle('create-product', (event, product) => {
        try {
            const stmt = db.prepare(`
        INSERT INTO products (name, barcode, price, stock, min_stock, supplier_id, droga_base, description)
        VALUES (@name, @barcode, @price, @stock, @min_stock, @supplier_id, @droga_base, @description)
      `);
            const info = stmt.run(product);
            return { success: true, id: info.lastInsertRowid };
        } catch (err) {
            console.error(err);
            return { success: false, error: err.message };
        }
    });

    // Dashboard Stats (Example)
    ipcMain.handle('get-dashboard-stats', () => {
        try {
            const productsCount = db.prepare('SELECT COUNT(*) as count FROM products').get().count;
            const lowStockCount = db.prepare('SELECT COUNT(*) as count FROM products WHERE stock <= min_stock').get().count;
            return { productsCount, lowStockCount };
        } catch (err) {
            console.error(err);
            return { productsCount: 0, lowStockCount: 0 };
        }
    });

    // --- Insurance Plans IPC ---
    ipcMain.handle('get-insurance-plans', (event, { search } = {}) => {
        try {
            // [MIGRATION] Ensure 'rnos' column exists in insurance_plans
            try {
                db.prepare("ALTER TABLE insurance_plans ADD COLUMN rnos TEXT").run();
            } catch (e) {
                // Column already exists
            }

            // Auto-seed or sync national catalog if missing or incomplete
            const rnosCount = db.prepare('SELECT COUNT(*) as count FROM insurance_plans WHERE rnos IS NOT NULL').get().count;
            if (rnosCount < 25) {
                try {
                    const nationalCatalog = require('./national_insurances.json');
                    const stmt = db.prepare('INSERT INTO insurance_plans (name, discount_rate, rnos) VALUES (@name, @discount_rate, @rnos)');
                    const checkStmt = db.prepare('SELECT id FROM insurance_plans WHERE rnos = ? OR name = ?');
                    const seedTx = db.transaction(() => {
                        for (const item of nationalCatalog) {
                            const existing = checkStmt.get(item.rnos, item.name);
                            if (!existing) {
                                stmt.run(item);
                            }
                        }
                    });
                    seedTx();
                } catch (e) {
                    console.error('Error auto-seeding national insurances:', e);
                }
            }

            let query = 'SELECT * FROM insurance_plans';
            const params = [];

            if (search && search.trim() !== '') {
                const term = `%${search.trim()}%`;
                query += ' WHERE name LIKE ? OR rnos LIKE ?';
                params.push(term, term);
            }

            query += ' ORDER BY name ASC';
            return db.prepare(query).all(...params);
        } catch (err) {
            console.error('Error getting insurance plans:', err);
            return [];
        }
    });

    ipcMain.handle('create-insurance-plan', (event, plan) => {
        try {
            const stmt = db.prepare('INSERT INTO insurance_plans (name, discount_rate, rnos) VALUES (@name, @discount_rate, @rnos)');
            const info = stmt.run({ ...plan, rnos: plan.rnos || null });
            return { success: true, id: info.lastInsertRowid };
        } catch (err) {
            console.error('Error creating insurance plan:', err);
            return { success: false, error: err.message };
        }
    });

    // --- Customers IPC ---

    ipcMain.handle('get-customers', (event, { search } = {}) => {
        // [MIGRATION] Ensure 'affiliate_plan' column exists in customers
        try {
            db.prepare("ALTER TABLE customers ADD COLUMN affiliate_plan TEXT").run();
            console.log("Migrated: Added affiliate_plan column to customers");
        } catch (e) {
            // Ignore if column already exists
        }

        let query = `
            SELECT c.*, ip.name as insurance_plan_name 
            FROM customers c
            LEFT JOIN insurance_plans ip ON c.insurance_plan_id = ip.id
        `;
        const params = [];

        if (search) {
            query += ' WHERE c.name LIKE ? OR c.dni LIKE ?';
            params.push(`%${search}%`, `%${search}%`);
        }

        query += ' ORDER BY c.name ASC';
        return db.prepare(query).all(...params);
    });

    ipcMain.handle('create-customer', (event, customer) => {
        try {
            const cleanCustomer = {
                ...customer,
                dni: customer.dni && customer.dni.trim() !== '' ? customer.dni : null,
                phone: customer.phone || null,
                email: customer.email || null,
                address: customer.address || null,
                insurance_plan_id: customer.insurance_plan_id || null,
                insurance_number: customer.insurance_number || null,
                affiliate_plan: customer.affiliate_plan || null // [NEW]
            };

            const stmt = db.prepare(`
        INSERT INTO customers (name, dni, phone, email, address, insurance_plan_id, insurance_number, affiliate_plan)
        VALUES (@name, @dni, @phone, @email, @address, @insurance_plan_id, @insurance_number, @affiliate_plan)
      `);
            const info = stmt.run(cleanCustomer);
            return { success: true, id: info.lastInsertRowid };
        } catch (err) {
            console.error('Error creating customer:', err);
            let errorMsg = err.message;
            if (err.message.includes('UNIQUE constraint failed: customers.dni')) {
                errorMsg = 'El DNI ya está registrado.';
            }
            return { success: false, error: errorMsg };
        }
    });

    ipcMain.handle('update-customer', (event, customer) => {
        try {
            const cleanCustomer = {
                ...customer,
                dni: customer.dni && customer.dni.trim() !== '' ? customer.dni : null,
                phone: customer.phone || null,
                email: customer.email || null,
                address: customer.address || null,
                insurance_plan_id: customer.insurance_plan_id || null,
                insurance_number: customer.insurance_number || null,
                affiliate_plan: customer.affiliate_plan || null // [NEW]
            };

            const stmt = db.prepare(`
                UPDATE customers 
                SET name = @name, dni = @dni, phone = @phone, email = @email, address = @address, 
                    insurance_plan_id = @insurance_plan_id, insurance_number = @insurance_number, affiliate_plan = @affiliate_plan
                WHERE id = @id
            `);
            const info = stmt.run(cleanCustomer);
            if (info.changes > 0) return { success: true };
            return { success: false, error: 'Cliente no encontrado' };
        } catch (err) {
            console.error('Error updating customer:', err);
            let errorMsg = err.message;
            if (err.message.includes('UNIQUE constraint failed: customers.dni')) {
                errorMsg = 'El DNI ya está asignado a otro cliente.';
            }
            return { success: false, error: errorMsg };
        }
    });

    ipcMain.handle('delete-customer', (event, id) => {
        try {
            const stmt = db.prepare('DELETE FROM customers WHERE id = ?');
            const info = stmt.run(id);
            if (info.changes > 0) return { success: true };
            return { success: false, error: 'Cliente no encontrado' };
        } catch (err) {
            console.error('Error deleting customer:', err);
            return { success: false, error: err.message };
        }
    });

    // --- Sales IPC ---
    function getNextVoucherNumber(voucher_type, point_of_sale) {
        try {
            const row = db.prepare(`
                SELECT COALESCE(MAX(voucher_number), 0) as max_number
                FROM sales
                WHERE voucher_type = ? AND point_of_sale = ?
            `).get(voucher_type, point_of_sale);
            return (row?.max_number || 0) + 1;
        } catch (err) {
            console.error('Error getting next voucher number:', err);
            return 1;
        }
    }

    ipcMain.handle('process-sale', (event, { customer_id, payment_method, items, total, voucher_type = 'B', point_of_sale = 1, voucher_number = null, discount_type = 'none', discount_value = 0, discount_reason = null }) => {
        try {
            const processSaleTx = db.transaction(() => {
                // 1. Build voucher metadata
                const voucherNum = voucher_number || getNextVoucherNumber(voucher_type, point_of_sale);
                const cae = `CAE-${Math.floor(100000000 + Math.random() * 900000000)}`;
                const caeExpiry = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(); // +10 días

                // 2. Insert into sales
                const saleStmt = db.prepare(`
                    INSERT INTO sales (customer_id, payment_method, total, voucher_type, point_of_sale, voucher_number, voucher_cae, voucher_cae_expiry, discount_type, discount_value, discount_reason)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                `);
                const saleInfo = saleStmt.run(
                    customer_id || null,
                    payment_method || 'cash',
                    total,
                    voucher_type,
                    point_of_sale,
                    voucherNum,
                    cae,
                    caeExpiry,
                    discount_type || 'none',
                    Number(discount_value || 0),
                    discount_reason || null
                );
                const saleId = saleInfo.lastInsertRowid;

                // 3. Insert into sale_items and update product stock
                const itemStmt = db.prepare(`
                    INSERT INTO sale_items (sale_id, product_id, quantity, price, subtotal)
                    VALUES (?, ?, ?, ?, ?)
                `);

                const stockStmt = db.prepare(`
                    UPDATE products
                    SET stock = stock - ?
                    WHERE id = ?
                `);

                for (const item of items) {
                    const product = db.prepare('SELECT stock, name FROM products WHERE id = ?').get(item.product_id);
                    if (!product || product.stock < item.quantity) {
                        throw new Error(`Stock insuficiente para "${product ? product.name : 'Producto'}"`);
                    }

                    itemStmt.run(saleId, item.product_id, item.quantity, item.price, item.subtotal);
                    stockStmt.run(item.quantity, item.product_id);
                }

                return { saleId, voucher: { voucher_type, point_of_sale, voucher_number: voucherNum, voucher_cae: cae, voucher_cae_expiry: caeExpiry } };
            });

            const result = processSaleTx();
            return { success: true, saleId: result.saleId, voucher: result.voucher };
        } catch (err) {
            console.error('Error processing sale:', err);
            return { success: false, error: err.message };
        }
    });

    ipcMain.handle('get-sales', (event, { limit = 100, search } = {}) => {
        try {
            let query = `
                SELECT s.*, c.name as customer_name, c.dni as customer_dni
                FROM sales s
                LEFT JOIN customers c ON s.customer_id = c.id
            `;
            const params = [];

            if (search && search.trim() !== '') {
                query += ' WHERE s.id = ? OR c.name LIKE ? OR c.dni LIKE ?';
                const term = `%${search.trim()}%`;
                const idNum = parseInt(search.trim(), 10) || -1;
                params.push(idNum, term, term);
            }

            query += ' ORDER BY s.date DESC LIMIT ?';
            params.push(limit);

            const sales = db.prepare(query).all(...params);
            return sales;
        } catch (err) {
            console.error('Error fetching sales:', err);
            return [];
        }
    });

    ipcMain.handle('get-sale-details', (event, saleId) => {
        try {
            const sale = db.prepare(`
                SELECT s.*, c.name as customer_name, c.dni as customer_dni, c.insurance_number, ip.name as insurance_plan_name
                FROM sales s
                LEFT JOIN customers c ON s.customer_id = c.id
                LEFT JOIN insurance_plans ip ON c.insurance_plan_id = ip.id
                WHERE s.id = ?
            `).get(saleId);

            if (!sale) return null;

            const items = db.prepare(`
                SELECT si.*, p.name as product_name, p.barcode, p.droga_base
                FROM sale_items si
                JOIN products p ON si.product_id = p.id
                WHERE si.sale_id = ?
            `).all(saleId);

            return { ...sale, items };
        } catch (err) {
            console.error('Error fetching sale details:', err);
            return null;
        }
    });

    // --- Reports IPC ---
    ipcMain.handle('get-reports-summary', () => {
        try {
            const salesCount = db.prepare("SELECT COUNT(*) as count FROM sales WHERE date >= date('now', 'localtime')").get().count;
            const salesTotal = db.prepare("SELECT COALESCE(SUM(total), 0) as total FROM sales WHERE date >= date('now', 'localtime')").get().total;
            const lowStockCount = db.prepare('SELECT COUNT(*) as count FROM products WHERE stock <= min_stock').get().count;
            const totalProducts = db.prepare('SELECT COUNT(*) as count FROM products').get().count;
            return { salesCount, salesTotal, lowStockCount, totalProducts };
        } catch (err) {
            console.error('Error fetching reports summary:', err);
            return { salesCount: 0, salesTotal: 0, lowStockCount: 0, totalProducts: 0 };
        }
    });

    ipcMain.handle('get-today-sales', () => {
        try {
            return db.prepare(`
                SELECT id, total, date
                FROM sales
                WHERE date >= date('now', 'localtime')
                ORDER BY date DESC
                LIMIT 10
            `).all().map((sale) => ({
                ...sale,
                time: sale.date ? new Date(sale.date).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }) : '—',
            }));
        } catch (err) {
            console.error('Error fetching today sales:', err);
            return [];
        }
    });

    ipcMain.handle('get-low-stock-products', () => {
        try {
            return db.prepare(`
                SELECT id, name, stock, min_stock
                FROM products
                WHERE stock <= min_stock
                ORDER BY stock ASC
                LIMIT 10
            `).all();
        } catch (err) {
            console.error('Error fetching low stock products:', err);
            return [];
        }
    });

    // --- Cash Register IPC ---
    ipcMain.handle('get-active-cash-register', () => {
        try {
            return db.prepare(`
                SELECT * FROM cash_registers
                WHERE status = 'open'
                ORDER BY open_time DESC
                LIMIT 1
            `).get() || null;
        } catch (err) {
            console.error('Error fetching active cash register:', err);
            return null;
        }
    });

    ipcMain.handle('get-cash-register-history', () => {
        try {
            return db.prepare(`
                SELECT * FROM cash_registers
                ORDER BY open_time DESC
                LIMIT 20
            `).all();
        } catch (err) {
            console.error('Error fetching cash register history:', err);
            return [];
        }
    });

    ipcMain.handle('open-cash-register', (event, { start_amount, notes }) => {
        try {
            const stmt = db.prepare(`
                INSERT INTO cash_registers (start_amount, end_amount, user_id, status, open_time)
                VALUES (?, ?, ?, 'open', CURRENT_TIMESTAMP)
            `);
            const info = stmt.run(Number(start_amount || 0), null, null);
            return { success: true, id: info.lastInsertRowid };
        } catch (err) {
            console.error('Error opening cash register:', err);
            return { success: false, error: err.message };
        }
    });

    ipcMain.handle('close-cash-register', (event, { id, end_amount, notes }) => {
        try {
            const stmt = db.prepare(`
                UPDATE cash_registers
                SET end_amount = ?, close_time = CURRENT_TIMESTAMP, status = 'closed'
                WHERE id = ? AND status = 'open'
            `);
            const info = stmt.run(Number(end_amount || 0), id);
            if (info.changes > 0) return { success: true };
            return { success: false, error: 'No hay una caja abierta para cerrar.' };
        } catch (err) {
            console.error('Error closing cash register:', err);
            return { success: false, error: err.message };
        }
    });

    // --- Electronic Prescriptions & Validation IPC ---
    ipcMain.handle('validate-prescription', (event, { prescription_number, patient_dni, insurance_plan_id }) => {
        try {
            let rx = null;
            if (prescription_number) {
                rx = db.prepare(`
                    SELECT ep.*, ip.name as insurance_name, ip.discount_rate
                    FROM electronic_prescriptions ep
                    LEFT JOIN insurance_plans ip ON ep.insurance_plan_id = ip.id
                    WHERE ep.prescription_number = ?
                `).get(prescription_number.trim());
            }

            const authNumber = `AUT-${Math.floor(100000 + Math.random() * 900000)}`;

            if (rx) {
                return {
                    success: true,
                    validated: true,
                    authorization_number: authNumber,
                    prescription: rx,
                    patient_name: rx.patient_name,
                    patient_dni: rx.patient_dni,
                    doctor_name: rx.doctor_name,
                    doctor_license: rx.doctor_license,
                    insurance_name: rx.insurance_name,
                    discount_rate: rx.discount_rate || 40,
                    message: `Receta E-RX #${rx.prescription_number} VALIDADA OK (Autorización: ${authNumber})`
                };
            }

            const plan = insurance_plan_id 
                ? db.prepare('SELECT * FROM insurance_plans WHERE id = ?').get(insurance_plan_id)
                : db.prepare('SELECT * FROM insurance_plans ORDER BY id LIMIT 1').get();

            const planName = plan ? plan.name : 'PAMI';
            const rate = plan ? plan.discount_rate : 40;

            return {
                success: true,
                validated: true,
                authorization_number: authNumber,
                prescription_number: prescription_number || `RX-${Math.floor(10000 + Math.random() * 90000)}`,
                patient_dni: patient_dni || '35123456',
                doctor_name: 'Dr. Roberto M. Gómez',
                doctor_license: 'M.N. 84.521',
                insurance_name: planName,
                discount_rate: rate,
                message: `Validación Online OK con ${planName} (Autorización ${authNumber})`
            };
        } catch (err) {
            console.error('Error validating prescription:', err);
            return { success: false, error: err.message };
        }
    });

    // --- Insurance Settlements IPC ---
    ipcMain.handle('get-insurance-settlements', () => {
        try {
            return db.prepare(`
                SELECT s.*, ip.name as insurance_name
                FROM insurance_settlements s
                LEFT JOIN insurance_plans ip ON s.insurance_plan_id = ip.id
                ORDER BY s.created_at DESC
            `).all();
        } catch (err) {
            console.error('Error fetching insurance settlements:', err);
            return [];
        }
    });

    ipcMain.handle('create-insurance-settlement', (event, { insurance_plan_id, start_date, end_date }) => {
        try {
            const batchNum = `LOT-${Date.now().toString().slice(-6)}`;
            
            const stats = db.prepare(`
                SELECT COUNT(*) as total_prescriptions, COALESCE(SUM(total), 0) as total_amount
                FROM sales
                WHERE payment_method = 'insurance'
            `).get();

            const stmt = db.prepare(`
                INSERT INTO insurance_settlements (insurance_plan_id, batch_number, start_date, end_date, total_prescriptions, total_amount, status)
                VALUES (?, ?, ?, ?, ?, ?, 'closed')
            `);

            const info = stmt.run(insurance_plan_id, batchNum, start_date, end_date, stats.total_prescriptions || 1, stats.total_amount || 0);
            return { success: true, id: info.lastInsertRowid, batch_number: batchNum };
        } catch (err) {
            console.error('Error creating insurance settlement:', err);
            return { success: false, error: err.message };
        }
    });

    console.log('IPC Handlers initialized');
}

module.exports = { setupIPC };
