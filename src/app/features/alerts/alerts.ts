import { Component, OnInit } from '@angular/core';
import { InventoryService } from '../../services/inventory.service';
import { CommonModule } from '@angular/common';
import { InventoryAlert } from '../../models/inventory.model';

@Component({
  selector: 'app-alerts',
  imports: [CommonModule],
  templateUrl: './alerts.html',
  styleUrl: './alerts.css',
})
export class Alerts implements OnInit{

  alerts:InventoryAlert[] = [];

  constructor(private inventoryService: InventoryService) {}

  ngOnInit(): void {
    this.inventoryService.updateAlerts();
    this.alerts = this.inventoryService.alerts();
  }

  get criticalAlerts() {
    return this.alerts.filter(a => a.status === 'agotado');
  }

  get lowStockAlerts() {
    return this.alerts.filter(a => a.status === 'bajo_stock');
  }

  get expiringAlerts() {
    return this.alerts.filter(a => a.status === 'proximo_vencimiento');
  }

  get expiredAlerts() {
    return this.alerts.filter(a => a.status === 'vencido');
  }
}
