import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Product } from '../../models/inventory.model';
import { InventoryService } from '../../services/inventory.service';

@Component({
  selector: 'app-inventory',
  imports: [CommonModule, FormsModule],
  templateUrl: './inventory.html',
  styleUrl: './inventory.css',
})
export class Inventory implements OnInit {
  searchQuery = signal('');
  isDialogOpen = signal(false);
  isEditMode = signal(false);
  currentProduct: Product | null = null;

  products:Product[] = [];

  formData = signal({
    name: '',
    sku: '',
    price: '',
    quantity: '',
    minStock: '',
    category: '',
    description: '',
    expiryDate: '',
  });

  constructor(private inventoryService: InventoryService) {}

  ngOnInit(): void {
    this.products = this.inventoryService.products();
  }

  get filteredProducts(): Product[] {
    return this.inventoryService.searchProducts(this.searchQuery());
  }

  openAddDialog(): void {
    this.isEditMode.set(false);
    this.resetForm();
    this.isDialogOpen.set(true);
  }

  openEditDialog(product: Product): void {
    this.isEditMode.set(true);
    this.currentProduct = product;
    this.formData.set({
      name: product.name,
      sku: product.sku,
      price: product.price.toString(),
      quantity: product.quantity.toString(),
      minStock: product.minStock.toString(),
      category: product.category,
      description: product.description || '',
      expiryDate: product.expiryDate
        ? new Date(product.expiryDate).toISOString().split('T')[0]
        : '',
    });
    this.isDialogOpen.set(true);
  }

  closeDialog(): void {
    this.isDialogOpen.set(false);
    this.resetForm();
  }

  resetForm(): void {
    this.formData.set({
      name: '',
      sku: '',
      price: '',
      quantity: '',
      minStock: '',
      category: '',
      description: '',
      expiryDate: '',
    });
  }

  saveProduct(): void {
    const data = this.formData();
    if (this.isEditMode() && this.currentProduct) {
      this.inventoryService.updateProduct(this.currentProduct.id, {
        name: data.name,
        sku: data.sku,
        price: parseFloat(data.price),
        quantity: parseInt(data.quantity),
        minStock: parseInt(data.minStock) || 5,
        category: data.category,
        description: data.description,
        expiryDate: data.expiryDate ? new Date(data.expiryDate).getTime() : undefined,
        updatedAt: Date.now(),
      });
    } else {
      this.inventoryService.addProduct({
        name: data.name,
        sku: data.sku,
        price: parseFloat(data.price),
        quantity: parseInt(data.quantity),
        minStock: parseInt(data.minStock) || 5,
        category: data.category,
        description: data.description,
        expiryDate: data.expiryDate ? new Date(data.expiryDate).getTime() : undefined,
      });
    }
    this.products = this.inventoryService.products();
    this.closeDialog();
  }

  deleteProduct(id: string): void {
    if (confirm('¿Estás seguro de que deseas eliminar este producto?')) {
      this.inventoryService.deleteProduct(id);
    }
  }
}
