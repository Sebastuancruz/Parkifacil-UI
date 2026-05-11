import { Component, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil, finalize } from 'rxjs/operators';

import {
  ExecutiveReportData,
  ReportFilters,
} from '../../../core/models';
import {
  ExecutiveReportService,
  ReportExportService,
} from '../../../core/services';
import { ExecutiveFiltersComponent } from '../../components/executive-filters/executive-filters.component';

/**
 * ExecutiveReportPageComponent
 * 
 * Componente contenedor/smart que orquesta la generación de reportes ejecutivos.
 * 
 * Flujo:
 * 1. Usuario configura filtros
 * 2. Usuario hace clic en "Generar Reporte"
 * 3. Se llama a ExecutiveReportService
 * 4. Los datos se muestran en componentes de presentación
 * 5. Usuario puede exportar a PDF
 */
@Component({
  selector: 'app-executive-report-page',
  templateUrl: './executive-report-page.component.html',
  styleUrls: ['./executive-report-page.component.scss']
})
export class ExecutiveReportPageComponent implements OnInit, OnDestroy {

  @ViewChild(ExecutiveFiltersComponent) filtersComponent!: ExecutiveFiltersComponent;

  // Estado del reporte
  reportData: ExecutiveReportData | null = null;
  isLoading = false;
  error: string | null = null;

  // Para tracking de suscripciones
  private destroy$ = new Subject<void>();

  constructor(
    private reportService: ExecutiveReportService,
    private exportService: ReportExportService,
  ) { }

  ngOnInit(): void {
    // Nada especial en init, esperar a que usuario genere el reporte
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Genera el reporte ejecutivo basado en filtros
   */
  generateReport(): void {
    if (!this.filtersComponent.isFormValid) {
      this.error = 'Por favor complete los filtros correctamente';
      return;
    }

    const filters = this.filtersComponent.getFilters();
    this.isLoading = true;
    this.error = null;
    this.reportData = null;

    this.reportService.generateReport(filters)
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => this.isLoading = false)
      )
      .subscribe({
        next: (data) => {
          this.reportData = data;
          console.log('Reporte ejecutivo generado:', data);
        },
        error: (err) => {
          this.error = err.message || 'Error al generar el reporte';
          console.error('Error:', err);
        }
      });
  }

  /**
   * Exporta el reporte actual a PDF
   */
  exportToPDF(): void {
    if (!this.reportData) {
      this.error = 'No hay reporte para exportar';
      return;
    }

    try {
      const nombreArchivo = `Reporte-Ejecutivo-${this.obtenerFechaHoy()}.pdf`;
      this.exportService.exportExecutiveToPDF(this.reportData, nombreArchivo);
    } catch (err) {
      this.error = 'Error al exportar PDF';
      console.error(err);
    }
  }

  /**
   * Visualiza el reporte en nueva ventana
   */
  previewPDF(): void {
    if (!this.reportData) {
      this.error = 'No hay reporte para visualizar';
      return;
    }

    try {
      this.exportService.previewExecutivePDF(this.reportData);
    } catch (err) {
      this.error = 'Error al visualizar PDF';
      console.error(err);
    }
  }

  /**
   * Limpia los datos actuales
   */
  clearReport(): void {
    this.reportData = null;
    this.error = null;
  }

  /**
   * Obtiene la fecha de hoy para nombre de archivo
   */
  private obtenerFechaHoy(): string {
    const hoy = new Date();
    const dia = String(hoy.getDate()).padStart(2, '0');
    const mes = String(hoy.getMonth() + 1).padStart(2, '0');
    const anio = hoy.getFullYear();
    return `${dia}-${mes}-${anio}`;
  }
}
