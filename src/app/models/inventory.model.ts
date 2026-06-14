export interface Product {
  id: string;
  name: string;
  sku: string;
  price: number;
  quantity: number;
  minStock: number;
  category: string;
  description?: string;
  expiryDate?: number;
  createdAt: number;
  updatedAt: number;
}

export interface CartItem {
  productId: string;
  productName: string;
  price: number;
  quantity: number;
  subtotal: number;
}

export interface Sale {
  id: string;
  items: CartItem[];
  total: number;
  paymentMethod: 'efectivo' | 'billetera_digital';
  vendedorId: string;
  vendedorName: string;
  notes?: string;
  createdAt: number;
}

export interface ProviderOrder {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  status: 'pendiente' | 'completado' | 'cancelado';
  provider: string;
  createdAt: number;
  completedAt?: number;
  notes?: string;
}

export interface InventoryAlert {
  id: string;
  productId: string;
  productName: string;
  currentStock: number;
  minStock: number;
  status: 'bajo_stock' | 'agotado' | 'normal' | 'proximo_vencimiento' | 'vencido';
  expiryDate?: number;
  lastSyncTime: number;
  createdAt: number;
}

export interface SyncLog {
  id: string;
  action: string;
  module: string;
  details: any;
  timestamp: number;
  user: string;
}

export interface User {
  id: string;
  username: string;
  role: 'admin' | 'vendedor';
  createdAt: number;
}
