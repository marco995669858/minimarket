import { CommonModule } from '@angular/common';
import { Component, ElementRef, ViewChild } from '@angular/core';
import { InventoryService } from '../../services/inventory.service';
import { Product, Sale } from '../../models/inventory.model';
import { NgxEchartsModule } from 'ngx-echarts';
import { jsPDF } from 'jspdf';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [NgxEchartsModule,CommonModule],
  templateUrl: './reports.html',
  styleUrl: './reports.css',
})
export class Reports {
  @ViewChild('reportContent') reportContent!: ElementRef;

  sales:Sale[] = [];
  products:Product[] = [];
  totalSales:number | null= null;
  salesCount:number | null = null;

  salesChartOptions: any = {};
  paymentChartOptions: any = {};
  inventoryChartOptions: any = {};

  constructor(private inventoryService: InventoryService) {}

  ngOnInit(): void {
    this.generateCharts();
    this.sales = this.inventoryService.sales();
    this.products = this.inventoryService.products();
    this.totalSales = this.inventoryService.getTotalSales();
    this.salesCount = this.inventoryService.getSalesCount();
  }

  generateCharts(): void {
    // Sales by Day
    const salesByDay = this.groupSalesByDay();
    this.salesChartOptions = {
      tooltip: { trigger: 'axis' },
      xAxis: { type: 'category', data: Object.keys(salesByDay) },
      yAxis: { type: 'value' },
      series: [
        {
          data: Object.values(salesByDay),
          type: 'line',
          smooth: true,
          itemStyle: { color: '#3b82f6' },
        },
      ],
    };

    // Payment Methods
    const paymentMethods = this.groupByPaymentMethod();
    this.paymentChartOptions = {
      tooltip: { trigger: 'item' },
      series: [
        {
          data: Object.entries(paymentMethods).map(([name, value]) => ({ name, value })),
          type: 'pie',
        },
      ],
    };

    // Inventory
    const topProducts = this.getTopProducts();
    this.inventoryChartOptions = {
      tooltip: { trigger: 'axis' },
      xAxis: { type: 'category', data: topProducts.map((p) => p.name) },
      yAxis: { type: 'value' },
      series: [
        {
          data: topProducts.map((p) => p.value),
          type: 'bar',
          itemStyle: { color: '#10b981' },
        },
      ],
    };
  }

  groupSalesByDay(): Record<string, number> {
    const grouped: Record<string, number> = {};
    this.sales.forEach((sale) => {
      const date = new Date(sale.createdAt).toLocaleDateString();
      grouped[date] = (grouped[date] || 0) + sale.total;
    });
    return grouped;
  }

  groupByPaymentMethod(): Record<string, number> {
    const grouped: Record<string, number> = {
      Efectivo: 0,
      'Billetera Digital': 0,
    };
    this.sales.forEach((sale) => {
      const key = sale.paymentMethod === 'efectivo' ? 'Efectivo' : 'Billetera Digital';
      grouped[key] += sale.total;
    });
    return grouped;
  }

  getTopProducts(): Array<{ name: string; value: number }> {
    return this.products
      .sort((a, b) => b.price * b.quantity - a.price * a.quantity)
      .slice(0, 10)
      .map((p) => ({
        name: p.name,
        value: p.price * p.quantity,
      }));
  }

  exportPDF(): void {
    const doc = new jsPDF();
    let yPosition = 10;

    doc.setFontSize(16);
    doc.text('Reporte de MiniMarket', 10, yPosition);
    yPosition += 10;

    doc.setFontSize(11);
    doc.text(`Fecha: ${new Date().toLocaleDateString()}`, 10, yPosition);
    yPosition += 8;

    doc.text(`Total Ventas: $${this.totalSales?.toFixed(2)}`, 10, yPosition);
    yPosition += 8;

    doc.text(`Transacciones: ${this.salesCount}`, 10, yPosition);
    yPosition += 15;

    doc.setFontSize(12);
    doc.text('Últimas Ventas:', 10, yPosition);
    yPosition += 8;

    this.sales
      .slice(0, 5)
      .forEach((sale) => {
        doc.setFontSize(10);
        doc.text(
          `${new Date(sale.createdAt).toLocaleString()} - $${sale.total.toFixed(2)}`,
          10,
          yPosition,
        );
        yPosition += 6;
      });

    doc.save(`reporte-minimarket-${new Date().toISOString().split('T')[0]}.pdf`);
  }
}
