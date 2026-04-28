import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { FiltrosReporte } from '../../models/operational-report.models';
import { OperationalReportService } from '../../../../core/services/operational-report.service';

/**
 * FilterOperationalComponent
 * 
 * Componente de filtros avanzados para reportes operativos
 * Incluye:
 * - Rango de fechas
 * - Filtro por zona
 * - Filtro por estado
 * - Búsqueda de parquímetro
 * - Checkbox para mostrar solo discrepancias
 */
@Component({
  selector: 'app-filter-operational',
  templateUrl: './filter-operational.component.html',
  styleUrls: ['./filter-operational.component.scss']
})
export class FilterOperationalComponent implements OnInit {

  @Input() initialFilters: FiltrosReporte = {};
  @Output() filtersChanged = new EventEmitter<FiltrosReporte>();

  filterForm!: FormGroup;
  
  // Opciones para dropdowns
  estados = [
    { label: 'Abierto', value: 'abierto' },
    { label: 'Cerrado', value: 'cerrado' },
    { label: 'Anulado', value: 'anulado' }
  ];

  zonas: Array<{ label: string; value: string }> = [];
  zonasLoading = false;

  parquimetros: Array<{ id: number; label: string; value: number }> = [];
  parquimetrosLoading = false;

  filtersExpanded = false;
  periodExpanded = false;
  criteriaExpanded = false;

  constructor(private fb: FormBuilder, private operationalReportService: OperationalReportService) { }

  ngOnInit(): void {
    this.initializeForm();
    this.loadZones();
    this.loadParquimetros();
    if (this.initialFilters) {
      this.loadInitialFilters();
    }
  }

  /**
   * Carga los parquímetros activos desde el backend
   */
  private loadParquimetros(): void {
    this.parquimetrosLoading = true;
    this.operationalReportService.getParquimetros().subscribe(
      (items) => {
        this.parquimetros = items || [];
        this.parquimetrosLoading = false;
      },
      (error) => {
        console.error('Error al cargar parquímetros:', error);
        this.parquimetrosLoading = false;
        this.parquimetros = [];
      }
    );
  }

  /**
   * Carga las zonas desde el backend
   */
  private loadZones(): void {
    this.zonasLoading = true;
    this.operationalReportService.getZones().subscribe(
      (zones) => {
        this.zonas = zones || [];
        this.zonasLoading = false;
      },
      (error) => {
        console.error('Error al cargar zonas:', error);
        this.zonasLoading = false;
        // Fallback a lista vacía si hay error
        this.zonas = [];
      }
    );
  }

  /**
   * Inicializa el formulario reactivo
   */
  private initializeForm(): void {
    const defaultDateRange = this.getCurrentMonthDateRange();

    this.filterForm = this.fb.group({
      fechaInicio: [defaultDateRange.fechaInicio],
      fechaFin: [defaultDateRange.fechaFin],
      zona: [null],
      estado: [null],
      parquimetros: [[]],
      conDiscrepancias: [false]
    });
  }

  /**
   * Carga los filtros iniciales
   */
  private loadInitialFilters(): void {
    const defaultDateRange = this.getCurrentMonthDateRange();

    this.filterForm.patchValue({
      fechaInicio: this.initialFilters.fechaInicio || defaultDateRange.fechaInicio,
      fechaFin: this.initialFilters.fechaFin || defaultDateRange.fechaFin,
      zona: this.initialFilters.zona || null,
      estado: this.initialFilters.estado || null,
      parquimetros: this.initialFilters.parquimetros || [],
      conDiscrepancias: this.initialFilters.conDiscrepancias || false
    });
  }

  /**
   * Aplica los filtros actuales
   */
  applyFilters(): void {
    if (this.filterForm.valid) {
      const filtros: FiltrosReporte = {
        fechaInicio: this.filterForm.get('fechaInicio')?.value,
        fechaFin: this.filterForm.get('fechaFin')?.value,
        zona: this.filterForm.get('zona')?.value,
        estado: this.filterForm.get('estado')?.value,
        parquimetros: this.filterForm.get('parquimetros')?.value || [],
        conDiscrepancias: this.filterForm.get('conDiscrepancias')?.value
      };

      // Validar que fechaInicio sea menor a fechaFin
      if (filtros.fechaInicio && filtros.fechaFin) {
        if (new Date(filtros.fechaInicio) > new Date(filtros.fechaFin)) {
          console.warn('Fecha inicio no puede ser mayor a fecha fin');
          return;
        }
      }

      this.filtersChanged.emit(filtros);
    }
  }

  /**
   * Limpia todos los filtros
   */
  clearFilters(): void {
    const defaultDateRange = this.getCurrentMonthDateRange();

    this.filterForm.reset({
      fechaInicio: defaultDateRange.fechaInicio,
      fechaFin: defaultDateRange.fechaFin,
      zona: null,
      estado: null,
      parquimetros: [],
      conDiscrepancias: false
    });
    this.applyFilters();
  }

  /**
   * Obtiene el objeto de filtros actual
   */
  getFilters(): FiltrosReporte {
    return this.filterForm.value;
  }

  /**
   * Verifica si hay filtros activos
   */
  hasActiveFilters(): boolean {
    const filters = this.getFilters();
    return !!(
      filters.fechaInicio ||
      filters.fechaFin ||
      filters.zona ||
      filters.estado ||
      (filters.parquimetros && filters.parquimetros.length > 0) ||
      filters.conDiscrepancias
    );
  }

  /**
   * Restablece filtro de fecha
   */
  clearDateRange(): void {
    const defaultDateRange = this.getCurrentMonthDateRange();

    this.filterForm.patchValue({
      fechaInicio: defaultDateRange.fechaInicio,
      fechaFin: defaultDateRange.fechaFin
    });
  }

  private getCurrentMonthDateRange(): { fechaInicio: Date; fechaFin: Date } {
    const today = new Date();

    return {
      fechaInicio: new Date(today.getFullYear(), today.getMonth(), 1),
      fechaFin: today
    };
  }

  /**
   * Cambia a rango predefinido (últimos 7 días)
   */
  setLastWeek(): void {
    const today = new Date();
    const sevenDaysAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    
    this.filterForm.patchValue({
      fechaInicio: sevenDaysAgo,
      fechaFin: today
    });
    this.applyFilters();
  }

  /**
   * Cambia a rango predefinido (último mes)
   */
  setLastMonth(): void {
    const today = new Date();
    const oneMonthAgo = new Date(today.getFullYear(), today.getMonth() - 1, today.getDate());
    
    this.filterForm.patchValue({
      fechaInicio: oneMonthAgo,
      fechaFin: today
    });
    this.applyFilters();
  }

  /**
   * Cambia a rango predefinido (último trimestre)
   */
  setLastQuarter(): void {
    const today = new Date();
    const threeMonthsAgo = new Date(today.getFullYear(), today.getMonth() - 3, today.getDate());
    
    this.filterForm.patchValue({
      fechaInicio: threeMonthsAgo,
      fechaFin: today
    });
    this.applyFilters();
  }

  openPeriodFilters(): void {
    this.filtersExpanded = true;
    this.periodExpanded = true;
    this.criteriaExpanded = false;
  }

  openCriteriaFilters(): void {
    this.filtersExpanded = true;
    this.periodExpanded = false;
    this.criteriaExpanded = true;
  }

  toggleFiltersPanel(): void {
    this.filtersExpanded = !this.filtersExpanded;

    if (this.filtersExpanded) {
      this.periodExpanded = true;
      this.criteriaExpanded = true;
    }
  }

  togglePeriodSection(): void {
    this.periodExpanded = !this.periodExpanded;
  }

  toggleCriteriaSection(): void {
    this.criteriaExpanded = !this.criteriaExpanded;
  }

  getPeriodLabel(): string {
    const start = this.filterForm?.get('fechaInicio')?.value;
    const end = this.filterForm?.get('fechaFin')?.value;

    if (!start && !end) {
      return 'Todos';
    }

    if (start && end) {
      return `${this.formatDate(start)} - ${this.formatDate(end)}`;
    }

    if (start) {
      return `Desde ${this.formatDate(start)}`;
    }

    return `Hasta ${this.formatDate(end)}`;
  }

  getZonaLabel(): string {
    const value = this.filterForm?.get('zona')?.value;
    if (!value) {
      return 'Todas';
    }
    const selected = this.zonas.find(z => z.value === value);
    return selected?.label || value;
  }

  getEstadoLabel(): string {
    const value = this.filterForm?.get('estado')?.value;
    if (!value) {
      return 'Todos';
    }
    const selected = this.estados.find(e => e.value === value);
    return selected?.label || value;
  }

  getParquimetrosLabel(): string {
    const selected = this.filterForm?.get('parquimetros')?.value as number[];
    if (!selected || selected.length === 0) {
      return 'Todos';
    }
    if (selected.length === 1) {
      const meter = this.parquimetros.find(p => p.value === selected[0]);
      return meter?.label || '1 seleccionado';
    }
    return `${selected.length} seleccionados`;
  }

  private formatDate(value: Date): string {
    const date = new Date(value);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  }
}
