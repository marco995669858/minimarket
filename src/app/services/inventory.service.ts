import { Injectable, signal, computed } from '@angular/core';
import { Product, Sale, ProviderOrder, InventoryAlert, SyncLog } from '../models/inventory.model';
import { StorageService } from './storage.service';

@Injectable({
  providedIn: 'root'
})
export class InventoryService {
  private readonly PRODUCTS_KEY = 'products';
  private readonly SALES_KEY = 'sales';
  private readonly ORDERS_KEY = 'orders';
  private readonly ALERTS_KEY = 'alerts';
  private readonly SYNC_LOGS_KEY = 'sync_logs';

  // Signals
  products = signal<Product[]>([]);
  sales = signal<Sale[]>([]);
  providerOrders = signal<ProviderOrder[]>([]);
  alerts = signal<InventoryAlert[]>([]);
  syncLogs = signal<SyncLog[]>([]);
  lastSyncTime = signal(Date.now());

  // Computed
  totalInventoryValue = computed(() => {
    return this.products().reduce((sum, p) => sum + (p.price * p.quantity), 0);
  });

  totalProductCount = computed(() => {
    return this.products().reduce((sum, p) => sum + p.quantity, 0);
  });

  lowStockProducts = computed(() => {
    return this.products().filter(p => p.quantity <= p.minStock && p.quantity > 0);
  });

  outOfStockProducts = computed(() => {
    return this.products().filter(p => p.quantity <= 0);
  });

  constructor(private storageService: StorageService) {
    this.loadData();
    this.initializeDemoData();
    this.updateAlerts();
  }

  private initializeDemoData(): void {
    if (this.products().length === 0) {
      // Demo products
      const demoProducts = [
        { name: 'Gaseosa 2L', sku: 'GAS001', price: 2.50, quantity: 15, minStock: 5, category: 'Bebidas', description: 'Gaseosa de 2 litros', expiryDate: Date.now() + 180 * 24 * 60 * 60 * 1000 },
        { name: 'Cerveza 355ml', sku: 'CER001', price: 1.50, quantity: 20, minStock: 10, category: 'Bebidas', description: 'Cerveza de 355ml', expiryDate: Date.now() + 365 * 24 * 60 * 60 * 1000 },
        { name: 'Agua Embotellada 500ml', sku: 'AGU001', price: 0.75, quantity: 30, minStock: 10, category: 'Bebidas', description: 'Agua natural', expiryDate: Date.now() + 90 * 24 * 60 * 60 * 1000 },
        { name: 'Leche 1L', sku: 'LEH001', price: 1.20, quantity: 12, minStock: 5, category: 'Lácteos', description: 'Leche entera', expiryDate: Date.now() + 2 * 24 * 60 * 60 * 1000 },
        { name: 'Queso Fresco 500g', sku: 'QUE001', price: 5.50, quantity: 8, minStock: 3, category: 'Lácteos', description: 'Queso artesanal', expiryDate: Date.now() + 7 * 24 * 60 * 60 * 1000 },
        { name: 'Pan de Molde', sku: 'PAN001', price: 2.00, quantity: 10, minStock: 5, category: 'Panadería', description: 'Pan integral', expiryDate: Date.now() - 1 * 24 * 60 * 60 * 1000 }
      ];

      demoProducts.forEach(p => this.addProduct(p));

      // Demo sales
      const demoSales = [
        { items: [{ productId: '1', productName: 'Gaseosa 2L', price: 2.50, quantity: 2, subtotal: 5.00 }], total: 5.00, paymentMethod: 'efectivo' as const, vendedorId: 'user1', vendedorName: 'Juan' },
        { items: [{ productId: '4', productName: 'Leche 1L', price: 1.20, quantity: 3, subtotal: 3.60 }], total: 3.60, paymentMethod: 'billetera_digital' as const, vendedorId: 'user2', vendedorName: 'María' }
      ];

      demoSales.forEach(s => this.addSale(s));

      // Demo orders
      const demoOrders = [
        { productId: '1', productName: 'Gaseosa 2L', quantity: 24, status: 'pendiente' as const, provider: 'Bebidas Nacionales' },
        { productId: '4', productName: 'Leche 1L', quantity: 10, status: 'completado' as const, provider: 'Lácteos del Valle', completedAt: Date.now() - 12 * 60 * 60 * 1000 }
      ];

      demoOrders.forEach(o => this.addProviderOrder(o));
    }
  }

  private loadData(): void {
    const products = this.storageService.getItem<Product[]>(this.PRODUCTS_KEY);
    const sales = this.storageService.getItem<Sale[]>(this.SALES_KEY);
    const orders = this.storageService.getItem<ProviderOrder[]>(this.ORDERS_KEY);
    const syncLogs = this.storageService.getItem<SyncLog[]>(this.SYNC_LOGS_KEY);

    if (products) this.products.set(products);
    if (sales) this.sales.set(sales);
    if (orders) this.providerOrders.set(orders);
    if (syncLogs) this.syncLogs.set(syncLogs);

    this.updateAlerts();
  }

  private saveData(): void {
    this.storageService.setItem(this.PRODUCTS_KEY, this.products());
    this.storageService.setItem(this.SALES_KEY, this.sales());
    this.storageService.setItem(this.ORDERS_KEY, this.providerOrders());
    this.storageService.setItem(this.SYNC_LOGS_KEY, this.syncLogs());
  }

  addProduct(product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): string {
    const id = Date.now().toString();
    const now = Date.now();

    let expiryDate: number | undefined;
    if (product.expiryDate && typeof product.expiryDate === 'string') {
      expiryDate = new Date(product.expiryDate).getTime();
    } else if (typeof product.expiryDate === 'number') {
      expiryDate = product.expiryDate;
    }

    const newProduct: Product = {
      ...product,
      expiryDate,
      id,
      createdAt: now,
      updatedAt: now
    };

    this.products.update(p => [...p, newProduct]);
    this.recordSync('inventario', { action: 'add_product', productId: id }, 'system');
    this.saveData();
    this.updateAlerts();
    return id;
  }

  updateProduct(id: string, updates: Partial<Product>): void {
    let processedUpdates = { ...updates };

    if (processedUpdates.expiryDate && typeof processedUpdates.expiryDate === 'string') {
      processedUpdates.expiryDate = new Date(processedUpdates.expiryDate).getTime();
    }

    this.products.update(products =>
      products.map(p => p.id === id ? { ...p, ...processedUpdates, updatedAt: Date.now() } : p)
    );

    this.recordSync('inventario', { action: 'update_product', productId: id, updates: processedUpdates }, 'system');
    this.saveData();
    this.updateAlerts();
  }

  deleteProduct(id: string): void {
    this.products.update(products => products.filter(p => p.id !== id));
    this.recordSync('inventario', { action: 'delete_product', productId: id }, 'system');
    this.saveData();
    this.updateAlerts();
  }

  searchProducts(query: string): Product[] {
    const lowerQuery = query.toLowerCase();
    return this.products().filter(p =>
      p.name.toLowerCase().includes(lowerQuery) ||
      p.sku.toLowerCase().includes(lowerQuery)
    );
  }

  addSale(sale: Omit<Sale, 'id' | 'createdAt'>): string {
    const id = `sale-${Date.now()}`;
    const now = Date.now();

    const newSale: Sale = { ...sale, id, createdAt: now };

    // Actualizar stock de productos
    sale.items.forEach(item => {
      this.products.update(products =>
        products.map(p => p.id === item.productId
          ? { ...p, quantity: p.quantity - item.quantity, updatedAt: now }
          : p
        )
      );
    });

    this.sales.update(s => [...s, newSale]);
    this.recordSync('ventas', { action: 'add_sale', saleId: id, total: sale.total }, 'system');
    this.saveData();
    this.updateAlerts();
    return id;
  }

  addProviderOrder(order: Omit<ProviderOrder, 'id' | 'createdAt'>): string {
    const id = `order-${Date.now()}`;
    const now = Date.now();

    const newOrder: ProviderOrder = { ...order, id, createdAt: now };
    this.providerOrders.update(o => [...o, newOrder]);
    this.recordSync('pedidos', { action: 'add_order', orderId: id }, 'system');
    this.saveData();
    return id;
  }

  updateProviderOrder(id: string, updates: Partial<ProviderOrder>): void {
    this.providerOrders.update(orders =>
      orders.map(o => o.id === id ? { ...o, ...updates } : o)
    );
    this.recordSync('pedidos', { action: 'update_order', orderId: id }, 'system');
    this.saveData();
  }

  updateAlerts(): void {
    const now = Date.now();
    const twoDaysMs = 2 * 24 * 60 * 60 * 1000;
    const newAlerts: InventoryAlert[] = [];

    this.products().forEach(product => {
      // Alertas de stock
      if (product.quantity <= 0) {
        newAlerts.push({
          id: `${product.id}-stock`,
          productId: product.id,
          productName: product.name,
          currentStock: product.quantity,
          minStock: product.minStock,
          status: 'agotado',
          lastSyncTime: now,
          createdAt: now
        });
      } else if (product.quantity <= product.minStock) {
        newAlerts.push({
          id: `${product.id}-stock`,
          productId: product.id,
          productName: product.name,
          currentStock: product.quantity,
          minStock: product.minStock,
          status: 'bajo_stock',
          lastSyncTime: now,
          createdAt: now
        });
      }

      // Alertas de vencimiento
      if (product.expiryDate) {
        if (product.expiryDate < now) {
          newAlerts.push({
            id: `${product.id}-expired`,
            productId: product.id,
            productName: product.name,
            currentStock: product.quantity,
            minStock: product.minStock,
            status: 'vencido',
            expiryDate: product.expiryDate,
            lastSyncTime: now,
            createdAt: now
          });
        } else if (product.expiryDate - now <= twoDaysMs) {
          newAlerts.push({
            id: `${product.id}-expiring`,
            productId: product.id,
            productName: product.name,
            currentStock: product.quantity,
            minStock: product.minStock,
            status: 'proximo_vencimiento',
            expiryDate: product.expiryDate,
            lastSyncTime: now,
            createdAt: now
          });
        }
      }
    });

    this.alerts.set(newAlerts);
    this.lastSyncTime.set(now);
    this.saveData();
  }

  private recordSync(module: string, details: any, user: string): void {
    const log: SyncLog = {
      id: `sync-${Date.now()}`,
      action: details.action,
      module,
      details,
      timestamp: Date.now(),
      user
    };
    this.syncLogs.update(logs => [...logs, log]);
  }

  getTotalSales(): number {
    return this.sales().reduce((sum, s) => sum + s.total, 0);
  }

  getSalesCount(): number {
    return this.sales().length;
  }

  getTodaySales(): Sale[] {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return this.sales().filter(s => s.createdAt >= today.getTime());
  }
}
