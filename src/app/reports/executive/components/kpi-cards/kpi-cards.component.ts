import { Component, Input } from '@angular/core';
import { ExecutiveReportData } from '../../../core/models';

/**
 * KpiCardsComponent
 * 
 * Componente de presentación que muestra las KPIs principales
 * del reporte ejecutivo en tarjetas destacadas.
 * 
 * KPIs mostrados:
 * - Total de Ingresos
 * - Total de Tickets
 * - Metros Activos
 * - Ingreso Promedio por Metro
 * - Variación Porcentual
 */
@Component({
  selector: 'app-kpi-cards',
  templateUrl: './kpi-cards.component.html',
  styleUrls: ['./kpi-cards.component.scss']
})
export class KpiCardsComponent {

  @Input() reportData!: ExecutiveReportData | null;

  /**
   * Obtiene el color del badge según variación
   */
  getVariationColor(variacion: number): string {
    if (variacion > 0) return '#4CAF50'; // Verde positivo
    if (variacion < 0) return '#F44336'; // Rojo negativo
    return '#FF9800'; // Naranja neutral
  }

  /**
   * Obtiene el ícono según variación
   */
  getVariationIcon(variacion: number): string {
    if (variacion > 0) return 'pi-arrow-up';
    if (variacion < 0) return 'pi-arrow-down';
    return 'pi-minus';
  }

  /**
   * Formatea moneda en español
   */
  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  }
}
