import { Component, Input } from '@angular/core';
import { DiaReporte } from '../../../core/models';

/**
 * DailyBreakdownTableComponent
 * 
 * Componente de presentación que muestra tabla con desglose diario
 * de ingresos, tickets, metros utilizados y variación.
 */
@Component({
  selector: 'app-daily-breakdown-table',
  templateUrl: './daily-breakdown-table.component.html',
  styleUrls: ['./daily-breakdown-table.component.scss']
})
export class DailyBreakdownTableComponent {

  @Input() dailyData: DiaReporte[] = [];

  /**
   * Columnas de la tabla
   */
  columns = [
    { field: 'fecha', header: 'Fecha', width: '20%' },
    { field: 'ingresos', header: 'Ingresos', width: '20%' },
    { field: 'tickets', header: 'Tickets', width: '15%' },
    { field: 'metrosUtilizados', header: 'Metros', width: '15%' },
    { field: 'ingresoPromedioPorMetro', header: 'Promedio/Metro', width: '20%' },
    { field: 'variacionDiaria', header: 'Variación %', width: '10%' },
  ];

  /**
   * Formatea fecha para visualización
   */
  formatDate(date: Date): string {
    return new Intl.DateTimeFormat('es-MX', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    }).format(new Date(date));
  }

  /**
   * Formatea moneda
   */
  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  }

  /**
   * Obtiene clase CSS para variación
   */
  getVariationClass(variacion: number): string {
    if (variacion > 0) return 'positive';
    if (variacion < 0) return 'negative';
    return 'neutral';
  }

  /**
   * Obtiene ícono para variación
   */
  getVariationIcon(variacion: number): string {
    if (variacion > 0) return 'pi-arrow-up';
    if (variacion < 0) return 'pi-arrow-down';
    return 'pi-minus';
  }
}
