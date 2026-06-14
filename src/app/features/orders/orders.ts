import { Component, OnInit, signal } from '@angular/core';
import { InventoryService } from '../../services/inventory.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Product, ProviderOrder } from '../../models/inventory.model';

@Component({
  selector: 'app-orders',
  imports: [CommonModule, FormsModule],
  templateUrl: './orders.html',
  styleUrl: './orders.css',
})
export class Orders implements OnInit {
  isDialogOpen = signal(false);
  formData = signal({
    productId: '',
    quantity: '',
    provider: '',
    notes: '',
  });

  orders:ProviderOrder[] = [];
  products:Product[] = []

  constructor(private inventoryService: InventoryService) {}

  ngOnInit(): void {
    this.orders = this.inventoryService.providerOrders();
    this.products = this.inventoryService.products();
  }

  openDialog(): void {
    this.resetForm();
    this.isDialogOpen.set(true);
  }

  resetForm(): void {
    this.formData.set({
      productId: '',
      quantity: '',
      provider: '',
      notes: '',
    });
  }

  closeDialog(): void {
    this.isDialogOpen.set(false);
  }

  createOrder(): void {
    const data = this.formData();
    const product = this.products?.find((p) => p.id === data.productId);

    if (product) {
      this.inventoryService.addProviderOrder({
        productId: data.productId,
        productName: product.name,
        quantity: parseInt(data.quantity),
        status: 'pendiente',
        provider: data.provider,
        notes: data.notes,
      });
      this.orders = this.inventoryService.providerOrders();
      this.closeDialog();
    }
  }

  updateStatus(orderId: string, newStatus: string): void {
    this.inventoryService.updateProviderOrder(orderId, {
      status: newStatus as any,
      completedAt: newStatus === 'completado' ? Date.now() : undefined,
    });
    this.orders = this.inventoryService.providerOrders();
  }
}
