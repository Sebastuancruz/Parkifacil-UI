import { Component, Input } from '@angular/core';

/**
 * TopMetersComponent
 * 
 * Componente de presentación que muestra los top N parquímetros
 * con mayor desempeño en términos de ingresos y tickets.
 */
@Component({
  selector: 'app-top-meters',
  templateUrl: './top-meters.component.html',
  styleUrls: ['./top-meters.component.scss']
})
export class TopMetersComponent {

  @Input() topMeters: any[] = [];

  /**
   * Obtiene el color de medalla según posición
   */
  getMedalColor(posicion: number): string {
    switch (posicion) {
      case 1:
        return '#FFD700'; // Oro
      case 2:
        return '#C0C0C0'; // Plata
      case 3:
        return '#CD7F32'; // Bronce
      default:
        return '#999'; // Gris
    }
  }

  /**
   * Obtiene el ícono de medalla
   */
  getMedalIcon(posicion: number): string {
    switch (posicion) {
      case 1:
        return 'pi-star-fill';
      case 2:
        return 'pi-star-fill';
      case 3:
        return 'pi-star-fill';
      default:
        return 'pi-circle-fill';
    }
  }

  /**
   * Formatea moneda
   */
  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  }

  /**
   * Obtiene porcentaje respecto al máximo
   */
  getPercentage(ingresos: number): number {
    if (this.topMeters.length === 0) return 0;
    const maxIngresos = this.topMeters[0].ingresos;
    return maxIngresos > 0 ? (ingresos / maxIngresos) * 100 : 0;
  }
}
