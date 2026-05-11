import { Component, Input } from '@angular/core';
import { CorteOperativo } from '../../../core/models';

/**
 * CorteDetailComponent
 * 
 * Tabla detallada de cortes con:
 * - Información del corte
 * - Desglose de importes (expandible)
 * - Discrepancias detectadas
 * - Estado del corte
 */
@Component({
  selector: 'app-corte-detail',
  templateUrl: './corte-detail.component.html',
  styleUrls: ['./corte-detail.component.scss']
})
export class CorteDetailComponent {

  @Input() cortes: CorteOperativo[] = [];

  expandedRows: { [key: number]: boolean } = {};

  columns = [
    { field: 'alias', header: 'Parquímetro', width: '15%' },
    { field: 'fechaCorte', header: 'Fecha Corte', width: '15%' },
    { field: 'estado', header: 'Estado', width: '12%' },
    { field: 'totalIngresos', header: 'Ingresos', width: '15%' },
    { field: 'cantidad', header: 'Tickets', width: '10%' },
    { field: 'discrepancia', header: 'Discrepancia', width: '15%' },
    { field: 'horasAbierto', header: 'Horas', width: '8%' },
  ];

  toggleExpand(corte: CorteOperativo): void {
    this.expandedRows[corte.id] = !this.expandedRows[corte.id];
  }

  isExpanded(corte: CorteOperativo): boolean {
    return this.expandedRows[corte.id] || false;
  }

  formatDate(date: Date): string {
    return new Intl.DateTimeFormat('es-MX', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(date));
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  }

  getEstadoBadgeSeverity(estado: string): string {
    switch (estado) {
      case 'cerrado':
        return 'success';
      case 'abierto':
        return 'warning';
      case 'anulado':
        return 'danger';
      default:
        return 'info';
    }
  }

  getDiscrepanciaColor(corte: CorteOperativo): string {
    if (!corte.discrepancia) return 'green';
    if (corte.discrepancia.porcentaje > 1) return 'red';
    return 'yellow';
  }
}
