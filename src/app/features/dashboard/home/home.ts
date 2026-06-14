import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { InventoryService } from '../../../services/inventory.service';
import { Product } from '../../../models/inventory.model';

@Component({
  selector: 'app-home',
  imports: [CommonModule],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnInit {
  totalProducts:number | null = null;
  totalValue:number | null = null;
  lowStockCount:Product[] = [];
  outOfStockCount:Product[] = [];

  constructor(private inventoryService: InventoryService) {}

  ngOnInit(): void {
    this.inventoryService.updateAlerts();
    this.totalProducts = this.inventoryService.totalProductCount();
    this.totalValue = this.inventoryService.totalInventoryValue();
    this.lowStockCount = this.inventoryService.lowStockProducts();
    this.outOfStockCount = this.inventoryService.outOfStockProducts();
  }

  getTotalSales(): number {
    return this.inventoryService.getTotalSales();
  }

  getSalesCount(): number {
    return this.inventoryService.getSalesCount();
  }
}
