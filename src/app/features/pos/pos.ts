import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CartItem, Product } from '../../models/inventory.model';
import { InventoryService } from '../../services/inventory.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-pos',
  imports: [CommonModule, FormsModule],
  templateUrl: './pos.html',
  styleUrl: './pos.css',
})
export class Pos implements OnInit{
  searchQuery = signal('');
  cartItems = signal<CartItem[]>([]);
  selectedPaymentMethod = signal<'efectivo' | 'billetera_digital'>('efectivo');
  isProcessing = signal(false);

  products:Product[] = [];

  get filteredProducts(): Product[] {
    return this.inventoryService.searchProducts(this.searchQuery());
  }

  get cartTotal(): number {
    return this.cartItems().reduce((sum, item) => sum + item.subtotal, 0);
  }

  constructor(
    private inventoryService: InventoryService,
    private authService: AuthService,
  ) {}

  ngOnInit(): void {
    this.products = this.inventoryService.products();
  }

  addToCart(product: Product): void {
    const existingItem = this.cartItems().find((item) => item.productId === product.id);

    if (existingItem) {
      if (existingItem.quantity < product.quantity) {
        this.cartItems.update((items) =>
          items.map((item) =>
            item.productId === product.id
              ? { ...item, quantity: item.quantity + 1, subtotal: (item.quantity + 1) * item.price }
              : item,
          ),
        );
      }
    } else {
      this.cartItems.update((items) => [
        ...items,
        {
          productId: product.id,
          productName: product.name,
          price: product.price,
          quantity: 1,
          subtotal: product.price,
        },
      ]);
    }
  }

  removeFromCart(productId: string): void {
    this.cartItems.update((items) => items.filter((item) => item.productId !== productId));
  }

  updateQuantity(productId: string, quantity: number): void {
    if (quantity <= 0) {
      this.removeFromCart(productId);
      return;
    }

    this.cartItems.update((items) =>
      items.map((item) =>
        item.productId === productId
          ? { ...item, quantity, subtotal: quantity * item.price }
          : item,
      ),
    );
  }

  completeSale(): void {
    if (this.cartItems().length === 0) {
      alert('El carrito está vacío');
      return;
    }

    this.isProcessing.set(true);

    const user = this.authService.getCurrentUser();
    const saleId = this.inventoryService.addSale({
      items: this.cartItems(),
      total: this.cartTotal,
      paymentMethod: this.selectedPaymentMethod(),
      vendedorId: user?.id || 'unknown',
      vendedorName: user?.username || 'Desconocido',
    });

    alert(`¡Venta completada!\nID: ${saleId}`);
    this.cartItems.set([]);
    this.searchQuery.set('');
    this.isProcessing.set(false);
  }

  clearCart(): void {
    this.cartItems.set([]);
  }
}
