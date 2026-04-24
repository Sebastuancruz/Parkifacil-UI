import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

import { ReportFilters, DateRangePreset } from '../../../core/models';

/**
 * OperationalFiltersComponent
 * 
 * Componente de filtros para reportes operativos.
 * Similar a ExecutiveFiltersComponent pero con opciones adicionales
 * para auditoría y validación.
 */
@Component({
  selector: 'app-operational-filters',
  templateUrl: './operational-filters.component.html',
  styleUrls: ['./operational-filters.component.scss']
})
export class OperationalFiltersComponent implements OnInit {

  filterForm!: FormGroup;
  
  dateRangePresets = DateRangePreset;
  selectedPreset: DateRangePreset = DateRangePreset.LAST_7_DAYS;

  availableMeters: any[] = [];
  selectedMeters: number[] = [];

  constructor(private fb: FormBuilder) {
    this.initializeForm();
  }

  ngOnInit(): void {
    this.applyPreset(DateRangePreset.LAST_7_DAYS);
  }

  private initializeForm(): void {
    this.filterForm = this.fb.group({
      fechaInicio: ['', Validators.required],
      fechaFin: ['', Validators.required],
      soloConAlertas: [false],
      incluirAbiertos: [true],
      incluirAnulados: [false],
    });

    this.filterForm.setValidators(this.dateRangeValidator());
  }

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
        return;
    }

    this.filterForm.patchValue({
      fechaInicio: this.formatDateInput(fechaInicio),
      fechaFin: this.formatDateInput(fechaFin),
    });

    this.selectedPreset = preset;
  }

  getFilters(): ReportFilters {
    const valores = this.filterForm.value;
    return {
      fechaInicio: new Date(valores.fechaInicio),
      fechaFin: new Date(valores.fechaFin),
      parquimetroIds: this.selectedMeters.length > 0 ? this.selectedMeters : undefined,
      incluirAbiertos: valores.incluirAbiertos,
      incluirAnulados: valores.incluirAnulados,
      soloConMovimiento: false, // Operativo quiere ver todo
      tipoReporte: 'operativo',
    };
  }

  private dateRangeValidator() {
    return (group: FormGroup) => {
      const inicio = new Date(group.get('fechaInicio')?.value);
      const fin = new Date(group.get('fechaFin')?.value);

      if (!inicio || !fin) return null;

      if (fin < inicio) {
        return { dateRangeInvalid: true };
      }

      const dias = (fin.getTime() - inicio.getTime()) / (1000 * 60 * 60 * 24);
      if (dias > 180) {
        return { dateRangeTooLarge: true };
      }

      return null;
    };
  }

  private formatDateInput(date: Date): string {
    const anno = date.getFullYear();
    const mes = String(date.getMonth() + 1).padStart(2, '0');
    const dia = String(date.getDate()).padStart(2, '0');
    return `${anno}-${mes}-${dia}`;
  }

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
