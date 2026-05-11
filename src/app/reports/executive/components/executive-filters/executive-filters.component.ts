import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import {
  ReportFilters,
  DateRangePreset,
} from '../../../core/models';

/**
 * ExecutiveFiltersComponent
 * 
 * Componente de presentación para filtros del reporte ejecutivo.
 * Responsabilidades:
 * - Renderizar formulario de filtros
 * - Aplicar valores preseleccionados
 * - Emitir eventos de cambio de filtros
 * - Validar rango de fechas (máx 180 días)
 */
@Component({
  selector: 'app-executive-filters',
  templateUrl: './executive-filters.component.html',
  styleUrls: ['./executive-filters.component.scss']
})
export class ExecutiveFiltersComponent implements OnInit {

  filterForm!: FormGroup;
  
  // Presets de rango de fechas
  dateRangePresets = DateRangePreset;
  selectedPreset: DateRangePreset = DateRangePreset.LAST_30_DAYS;

  // Para multi-select de parquímetros
  availableMeters: any[] = []; // TODO: obtener de API
  selectedMeters: number[] = [];

  constructor(private fb: FormBuilder) {
    this.initializeForm();
  }

  ngOnInit(): void {
    this.applyPreset(DateRangePreset.LAST_30_DAYS);
    // TODO: Cargar lista de parquímetros desde API
  }

  /**
   * Inicializa el formulario reactivo
   */
  private initializeForm(): void {
    this.filterForm = this.fb.group({
      fechaInicio: ['', Validators.required],
      fechaFin: ['', Validators.required],
      incluirAbiertos: [false],
      incluirAnulados: [false],
      soloConMovimiento: [true],
    });

    // Validar que fechaFin >= fechaInicio
    this.filterForm.setValidators(this.dateRangeValidator());
  }

  /**
   * Aplicar preset de rango de fechas
   */
  applyPreset(preset: DateRangePreset): void {
    const hoy = new Date();
    let fechaInicio: Date;
    let fechaFin = new Date(hoy);

    switch (preset) {
      case DateRangePreset.LAST_7_DAYS:
        fechaInicio = new Date(hoy.setDate(hoy.getDate() - 7));
        break;
      case DateRangePreset.LAST_30_DAYS:
        fechaInicio = new Date(hoy.setDate(hoy.getDate() - 30));
        break;
      case DateRangePreset.LAST_90_DAYS:
        fechaInicio = new Date(hoy.setDate(hoy.getDate() - 90));
        break;
      case DateRangePreset.CURRENT_MONTH:
        fechaInicio = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
        break;
      case DateRangePreset.LAST_MONTH:
        fechaInicio = new Date(hoy.getFullYear(), hoy.getMonth() - 1, 1);
        fechaFin = new Date(hoy.getFullYear(), hoy.getMonth(), 0);
        break;
      default:
        return; // Custom no aplica preset
    }

    this.filterForm.patchValue({
      fechaInicio: this.formatDateInput(fechaInicio),
      fechaFin: this.formatDateInput(fechaFin),
    });

    this.selectedPreset = preset;
  }

  /**
   * Obtiene los filtros en formato requerido por el servicio
   */
  getFilters(): ReportFilters {
    const valores = this.filterForm.value;
    return {
      fechaInicio: new Date(valores.fechaInicio),
      fechaFin: new Date(valores.fechaFin),
      parquimetroIds: this.selectedMeters.length > 0 ? this.selectedMeters : undefined,
      incluirAbiertos: valores.incluirAbiertos,
      incluirAnulados: valores.incluirAnulados,
      soloConMovimiento: valores.soloConMovimiento,
      tipoReporte: 'ejecutivo',
    };
  }

  /**
   * Valida que el rango de fechas sea válido
   */
  private dateRangeValidator() {
    return (group: FormGroup) => {
      const inicio = new Date(group.get('fechaInicio')?.value);
      const fin = new Date(group.get('fechaFin')?.value);

      if (!inicio || !fin) return null;

      // Validar que fin >= inicio
      if (fin < inicio) {
        return { dateRangeInvalid: true };
      }

      // Validar máximo 180 días
      const dias = (fin.getTime() - inicio.getTime()) / (1000 * 60 * 60 * 24);
      if (dias > 180) {
        return { dateRangeTooLarge: true };
      }

      return null;
    };
  }

  /**
   * Formatea fecha para input type="date"
   */
  private formatDateInput(date: Date): string {
    const anno = date.getFullYear();
    const mes = String(date.getMonth() + 1).padStart(2, '0');
    const dia = String(date.getDate()).padStart(2, '0');
    return `${anno}-${mes}-${dia}`;
  }

  /**
   * Getters para uso en template
   */
  get isFormValid(): boolean {
    return this.filterForm.valid;
  }

  get dateRangeError(): string {
    const errors = this.filterForm.errors;
    if (errors?.['dateRangeInvalid']) return 'La fecha final debe ser posterior a la inicial';
    if (errors?.['dateRangeTooLarge']) return 'El rango máximo es 180 días';
    return '';
  }
}
