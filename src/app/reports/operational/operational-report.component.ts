import { Component, OnInit } from '@angular/core';
import { MessageService } from 'primeng/api';
import { CorteOperativo, FiltrosReporte, ResumenEstadistico } from './models/operational-report.models';
import { OperationalReportService } from '../core/services/operational-report.service';

/**
 * OperationalReportComponent
 * 
 * Componente principal del reporte operativo
 * Integra:
 * - Filtros avanzados
 * - Estadísticas resumidas
 * - Tabla de cortes detallados
 * - Análisis de discrepancias
 * - Gráficos de tendencias
 */
@Component({
  selector: 'app-operational-report',
  templateUrl: './operational-report.component.html',
  styleUrls: ['./operational-report.component.scss'],
  providers: [MessageService]
})
export class OperationalReportComponent implements OnInit {

  // Data
  cortes: CorteOperativo[] = [];
  filtros: FiltrosReporte = {};
  estadisticas: ResumenEstadistico = {};
  
  // State
  loading = false;
  activeTab = 0;

  constructor(
    private reportService: OperationalReportService,
    private messageService: MessageService
  ) { }

  ngOnInit(): void {
    this.loadReportData();
  }

  /**
   * Carga los datos del reporte con los filtros actuales
   */
  loadReportData(): void {
    this.loading = true;
    
    this.reportService.getOperationalReport(this.filtros).subscribe({
      next: (data) => {
        console.log('🎯 Datos completos del servicio:', data);
        console.log('🎯 data.cortes:', data.cortes);
        console.log('🎯 data.estadisticas:', data.estadisticas);
        console.log('🎯 data.cortes length:', data.cortes?.length);
        
        this.cortes = data.cortes || [];
        this.estadisticas = data.estadisticas || {};
        
        console.log('✅ Asignados:');
        console.log('   this.cortes.length:', this.cortes.length);
        console.log('   this.estadisticas:', this.estadisticas);
        
        this.loading = false;
      },
      error: (error) => {
        console.error('Error al cargar reporte operativo:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo cargar el reporte operativo'
        });
        this.loading = false;
      }
    });
  }

  /**
   * Maneja el cambio de filtros
   */
  onFiltersChanged(filtros: FiltrosReporte): void {
    this.filtros = filtros;
    this.loadReportData();
  }

  /**
   * Exporta los datos del reporte
   */
  exportReportData(): void {
    try {
      this.reportService.exportReport(this.cortes, this.filtros).subscribe({
        next: (blob) => {
          const url = window.URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `reporte-operativo-${new Date().toISOString().split('T')[0]}.xlsx`;
          link.click();
          window.URL.revokeObjectURL(url);
          
          this.messageService.add({
            severity: 'success',
            summary: 'Éxito',
            detail: 'Reporte exportado correctamente'
          });
        },
        error: (error) => {
          console.error('Error al exportar reporte:', error);
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No se pudo exportar el reporte'
          });
        }
      });
    } catch (error) {
      console.error('Error en exportación:', error);
    }
  }

  /**
   * Descarga reporte en PDF
   */
  downloadPDF(): void {
    try {
      this.reportService.downloadPDF(this.cortes, this.filtros).subscribe({
        next: (blob) => {
          const url = window.URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `reporte-operativo-${new Date().toISOString().split('T')[0]}.pdf`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          window.URL.revokeObjectURL(url);
          
          this.messageService.add({
            severity: 'success',
            summary: 'Éxito',
            detail: 'Reporte PDF descargado correctamente'
          });
        },
        error: (error) => {
          console.error('Error al descargar PDF:', error);
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No se pudo descargar el PDF'
          });
        }
      });
    } catch (error) {
      console.error('Error en descarga PDF:', error);
    }
  }

  /**
   * Recarga los datos del reporte
   */
  refreshData(): void {
    this.loadReportData();
    this.messageService.add({
      severity: 'info',
      summary: 'Refresco',
      detail: 'Datos actualizados'
    });
  }

  goToCorteDetails(): void {
    this.activeTab = 1;
  }

}
