import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { CalendarModule } from 'primeng/calendar';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DialogModule } from 'primeng/dialog';
import { DropdownModule } from 'primeng/dropdown';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { MultiSelectModule } from 'primeng/multiselect';
import { TableModule } from 'primeng/table';
import { ToastModule } from 'primeng/toast';
import { ToolbarModule } from 'primeng/toolbar';
import { ConfirmationService, MessageService } from 'primeng/api';
import { CorteVendedor, TicketSaleService } from '../../service/ticket-sales.service';
import { CsvService } from '../../service/csv.service';
import generatePDF from '../../../pdfReport/ticket-sales-closure-report';
import generateSummaryIncomePDF from '../../../pdfReport/ticket-sales-income-report';

interface IncomeReport{
  fecha: string;
  totalCortes: number;
  totalTickets: number;
  totalImportes: number;
}

@Component({
  selector: 'app-ticket-sales-closure',
  standalone: true,
  imports: [
        MultiSelectModule,
        DropdownModule,
        ToastModule,
        ToolbarModule,
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        TableModule,
        ButtonModule,
        DialogModule,
        InputTextModule,
        InputNumberModule,
        CalendarModule,
        ConfirmDialogModule,
        ToastModule,
        CalendarModule
  ],
  providers:[MessageService, ConfirmationService],
  templateUrl: './ticket-sales-closure.component.html',
  styleUrl: './ticket-sales-closure.component.scss'
})
export class TicketSalesClosureComponent implements OnInit{

  salesService = inject(TicketSaleService);
  messageService = inject(MessageService);
  csvService = inject(CsvService);

  month: number = 0;
  year: number = 0;

  products: CorteVendedor[] = [];
  originalProducts: CorteVendedor[] = [];
  rangeDates = [];
  vendedorSearch: string = '';
  totalAmount: number = 0;

  visibleReportModal: boolean = false;
  visibleAmountDetail: boolean = false;
  cashCutDetailHeader: string = '';
  amountDetail: any[] = [];

  ngOnInit(): void {
    const { month, year } = this.getCurrentMonthAndYear();
	  this.month = month;
	  this.year = year;
    this.getCorteVendedores();
  }

  getCorteVendedores(){
    this.salesService.getCorteVendedores(this.month, this.year).subscribe({
      next: (data) => {
        let mapProdcts: CorteVendedor[] = [];
        mapProdcts = data.map((element: CorteVendedor) => {
          // El backend envía fecha_corte como string ISO 8601
          // (ej. "2026-02-28T22:00:00-06:00"). Antes se asumía Unix timestamp
          // (segundos), lo cual daba Invalid Date y mostraba "NaN/NaN/NaN" en la tabla.
          // parseApiDate maneja ambos formatos para no romper compatibilidad.
          const formatDate = this.parseApiDate(element.fecha_corte);
          element.fecha_corte = this.formatDate(formatDate);
          element.hora_corte = this.formatTime(formatDate);
          return element;
        });

        this.originalProducts = mapProdcts;
        this.applyFilters();
      },
      error: (err) => {
        this.addWarning('error', 'Error al obtener los cortes de vendedores', 'Error');
      }
    })
  }

  /**
   * Parsea un valor de fecha que puede venir del backend como:
   *  - string ISO 8601 (ej. "2026-02-28T22:00:00-06:00")
   *  - número Unix en segundos (compatibilidad con respuestas viejas)
   *  - null
   * Devuelve siempre un Date válido (o Invalid Date si llega null).
   */
  private parseApiDate(value: string | number | null | undefined): Date {
    if (value === null || value === undefined) {
      return new Date(NaN);
    }
    if (typeof value === 'number') {
      // Asumimos segundos (multiplicamos por 1000) para mantener compatibilidad.
      return new Date(value * 1000);
    }
    // String ISO 8601 o cualquier formato que Date() acepte.
    return new Date(value);
  }

  applyFilters(): void {
    let filtered = [...this.originalProducts];

    if (this.rangeDates && this.rangeDates.length > 0 && this.rangeDates[0]) {
      let endDateToUse = this.rangeDates[1] || this.rangeDates[0];
      const startDate = this.parseDate(this.rangeDates[0]);
      const endDate = this.parseDate(endDateToUse);

      filtered = filtered.filter(product => {
        const productDate = this.parseDate(product.fecha_corte);
        return productDate >= startDate && productDate <= endDate;
      });
    }

    if (this.vendedorSearch && this.vendedorSearch.trim() !== '') {
      const searchTerm = this.vendedorSearch.toLowerCase().trim();
      filtered = filtered.filter(product => 
        product.vendedor.nombre.toLowerCase().includes(searchTerm)
      );
    }

    this.products = filtered;
    this.totalAmount = this.products.reduce((acc, value) => acc + value.total, 0);
  }

  filterProducts(event: any): void {
    this.applyFilters();
  }

  clearProducts() {
    this.rangeDates = [];
    this.applyFilters();
  }

  async todayProducts() {
    const today = new Date();
    const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    
    this.rangeDates = [todayMidnight, todayMidnight] as any;
    
    this.month = today.getMonth() + 1;
    this.year = today.getFullYear();
    this.getCorteVendedores();

    setTimeout(() => {
      const day = today.getDate().toString().padStart(2, '0');
      const month = (today.getMonth() + 1).toString().padStart(2, '0');
      const year = today.getFullYear();
      const todayStr = `${day}/${month}/${year}`;
      
      const originalRangeDates = [...this.rangeDates];
      this.rangeDates = [todayStr, todayStr] as any;
      
      this.applyFilters();
      
      this.rangeDates = originalRangeDates;
    }, 500);
  }

  changeMonth(event: any) {
    // PrimeNG 17 ya emite `month` en formato 1-based (el componente hace
    // `this.currentMonth + 1` internamente antes de emitir el evento).
    // No hay que sumar 1 otra vez.
    const month = Number(event.month);
    const year = Number(event.year);

    this.month = month;
    this.year = year;

    this.getCorteVendedores();
  }

  parseDate(dateString: string | number | null): Date {
    if (!dateString) {
      return new Date(NaN);
    }
    if (typeof dateString === 'number') {
      return new Date(dateString * 1000);
    }
    const [day, month, year] = dateString.split('/').map(Number);
    return new Date(year, month - 1, day);
  }

  formatDate(date: Date): string {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  }

  formatTime(date: Date): string {
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
  }

  formatCurrency(total: number): string {
    return total.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });
  }

  amountsDetail(product: any) {
    if (product.detalles && Array.isArray(product.detalles)) {
      this.amountDetail = product.detalles.map(detalle => {
        let parsedDate = '';
        if (Array.isArray(detalle.fecha)) {
          let day = String(detalle.fecha[2]).padStart(2, '0');
          let month = String(detalle.fecha[1]).padStart(2, '0');
          let year = detalle.fecha[0];
          parsedDate = `${day}/${month}/${year}`;
        } else {
          parsedDate = detalle.fecha;
        }

        return {
          ...detalle,
          fecha_string: parsedDate
        };
      });
    } else {
      this.amountDetail = [];
    }

    this.cashCutDetailHeader = "Importes del corte " + product.corte;
    this.visibleAmountDetail = true;
  }

  getCurrentMonthAndYear(): { month: number, year: number } {
      const now = new Date();
      const month = now.getMonth() + 1;
      const year = now.getFullYear();
      return { month, year };
  }

  addWarning(severity: string, message: string, resumen: string){
    this.messageService.add({ severity: severity, summary: resumen, detail: message });
  }

  generateCsv() {
    if (this.products.length == 0) {
        this.addWarning('warn', 'No hay cortes para generar el reporte', 'Sin cortes');
        return;
    }

    let values = this.products.map((product) => {
      return {
        "fecha corte": product.fecha_corte,
        "hora corte": product.hora_corte,
        "vendedor": product.vendedor.nombre,
        "corte": product.corte,
        "total tickets": product.tickets,
        "total": product.total,
      }
    });

    let today = new Date();
    let day = today.getDate().toString().padStart(2, '0');
    let month = (today.getMonth() + 1).toString().padStart(2, '0');
    let year = today.getFullYear();
    let date = `${day}-${month}-${year}`;

    this.csvService.exportToCsv(values, `corte-vendedores-${date}.csv`);
  }

  generateVendorReport() {
    if (this.products.length == 0) {
      this.addWarning('warn', 'No hay cortes para generar el reporte', 'Sin cortes');
      return;
    }

    let values = this.products.map((product) => {
      return {
        fecha_corte: String(product.fecha_corte ?? ''),
        hora_corte: product.hora_corte,
        vendedor: product.vendedor.nombre,
        corte: product.corte,
        total: product.total,
        totalTickets: product.tickets
      }
    });

    let today = new Date();
    let day = today.getDate().toString().padStart(2, '0');
    let month = (today.getMonth() + 1).toString().padStart(2, '0');
    let year = today.getFullYear();
    let date = `${day}-${month}-${year}`;

    const total = this.products.reduce((acc, value) => acc + value.total, 0);

    let dateRangeStr = "";
    if (this.rangeDates && this.rangeDates.length > 0 && this.rangeDates[0]) {
      const startDateStr = this.rangeDates[0] instanceof Date ? this.formatDate(this.rangeDates[0]) : this.rangeDates[0];
      let endDateStr = startDateStr;
      
      if (this.rangeDates[1]) {
        endDateStr = this.rangeDates[1] instanceof Date ? this.formatDate(this.rangeDates[1]) : this.rangeDates[1];
      }
      
      dateRangeStr = startDateStr === endDateStr ? `El ${startDateStr}` : `Del ${startDateStr} al ${endDateStr}`;
    }

    generatePDF(values, this.formatCurrency(total), this.products.length, date, dateRangeStr, `reporte-corte-vendedores-${date}.pdf`);
  }

  generateIncomeReport() {
    if (this.products.length == 0) {
      this.addWarning('warn', 'No hay cortes para generar el reporte', 'Sin cortes');
      return;
    }

    const grouped = this.products.reduce((acc, product) => {
      const fechaCorte = String(product.fecha_corte ?? '');
      if (!acc[fechaCorte]) {
        acc[fechaCorte] = []
      }
      acc[fechaCorte].push(product);
      return acc;
    }, {} as Record<string, CorteVendedor[]>);

    const report: IncomeReport[] = Object.entries(grouped).map(([fecha, cortes]) => {
      const totalCortes = cortes.length;
      const totalTickets = cortes.reduce((sum, corte) => sum + corte.tickets, 0);
      const totalImportes = cortes.reduce((sum, corte) => sum + corte.total, 0);

      return {
        fecha,
        totalCortes,
        totalTickets,
        totalImportes
      };
    });

    let today = new Date();
    let day = today.getDate().toString().padStart(2, '0');
    let month = (today.getMonth() + 1).toString().padStart(2, '0');
    let year = today.getFullYear();
    let date = `${day}-${month}-${year}`;

    const total = this.products.reduce((acc, value) => acc + value.total, 0);

    let dateRangeStr = "";
    if (this.rangeDates && this.rangeDates.length > 0 && this.rangeDates[0]) {
      const startDateStr = this.rangeDates[0] instanceof Date ? this.formatDate(this.rangeDates[0]) : this.rangeDates[0];
      let endDateStr = startDateStr;
      
      if (this.rangeDates[1]) {
        endDateStr = this.rangeDates[1] instanceof Date ? this.formatDate(this.rangeDates[1]) : this.rangeDates[1];
      }
      
      dateRangeStr = startDateStr === endDateStr ? `El ${startDateStr}` : `Del ${startDateStr} al ${endDateStr}`;
    }

    generateSummaryIncomePDF(report, date, this.formatCurrency(total), dateRangeStr, `reporte-concentrado-ingresos-vendedores-${date}.pdf`);
  }
}


