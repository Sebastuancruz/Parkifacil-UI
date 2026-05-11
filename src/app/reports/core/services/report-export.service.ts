import { Injectable } from '@angular/core';
import { ExecutiveReportData, OperationalReportData } from '../models';

declare var pdfMake: any;

/**
 * ReportExportService
 * 
 * Maneja la exportación de reportes a PDF.
 * Utiliza pdfMake (ya disponible en dependencias).
 * 
 * Responsabilidades:
 * - Formatear datos para PDF
 * - Aplicar estilos y branding
 * - Generar y descargar archivo
 */
@Injectable({
  providedIn: 'root'
})
export class ReportExportService {

  constructor() { }

  /**
   * Exporta un reporte ejecutivo a PDF
   */
  exportExecutiveToPDF(report: ExecutiveReportData, nombreArchivo?: string): void {
    const filename = nombreArchivo || `Reporte-Ejecutivo-${this.obtenerFechaHoy()}.pdf`;
    
    const docDefinition = this.generarDocumentoEjecutivo(report);
    
    pdfMake.createPdf(docDefinition).download(filename);
  }

  /**
   * Exporta un reporte operativo a PDF
   */
  exportOperationalToPDF(report: OperationalReportData, nombreArchivo?: string): void {
    const filename = nombreArchivo || `Reporte-Operativo-${this.obtenerFechaHoy()}.pdf`;
    
    const docDefinition = this.generarDocumentoOperativo(report);
    
    pdfMake.createPdf(docDefinition).download(filename);
  }

  /**
   * Abre un reporte ejecutivo en nueva ventana (visualización previa)
   */
  previewExecutivePDF(report: ExecutiveReportData): void {
    const docDefinition = this.generarDocumentoEjecutivo(report);
    pdfMake.createPdf(docDefinition).open();
  }

  /**
   * Abre un reporte operativo en nueva ventana (visualización previa)
   */
  previewOperationalPDF(report: OperationalReportData): void {
    const docDefinition = this.generarDocumentoOperativo(report);
    pdfMake.createPdf(docDefinition).open();
  }

  // ============ GENERADORES DE DOCUMENTOS ============

  private generarDocumentoEjecutivo(report: ExecutiveReportData): any {
    const meta = report._meta;
    const summary = report.summary;

    return {
      pageSize: 'LETTER',
      pageMargins: [40, 40, 40, 40],
      
      header: {
        columns: [
          { text: 'Parkifácil', fontSize: 18, bold: true, color: '#0099CC' },
          { text: 'REPORTE EJECUTIVO', alignment: 'right', fontSize: 14, bold: true },
        ],
        margin: [40, 20, 40, 20],
        borderBottom: { color: '#0099CC', width: 2 },
      },

      footer: {
        text: `Generado el ${this.formatearFecha(meta.generadoEn)} | 
               Página {page} de {numpages}`,
        alignment: 'center',
        fontSize: 10,
        color: '#666',
      },

      content: [
        // Sección 1: Información General
        {
          text: 'INFORMACIÓN GENERAL',
          style: 'sectionHeader',
          margin: [0, 20, 0, 10],
        },
        {
          columns: [
            { text: `Período: ${this.formatearFecha(meta.filtrosAplicados.fechaInicio)} a ${this.formatearFecha(meta.filtrosAplicados.fechaFin)}` },
            { text: `Generado por: ${meta.generadoPor}`, alignment: 'right' },
          ],
          fontSize: 10,
          margin: [0, 0, 0, 15],
        },

        // Sección 2: KPIs Principales
        {
          text: 'INDICADORES CLAVE (KPIs)',
          style: 'sectionHeader',
          margin: [0, 20, 0, 10],
        },
        {
          columns: [
            {
              layout: 'lightHorizontalLines',
              table: {
                headerRows: 1,
                widths: ['50%', '50%'],
                body: [
                  [
                    { text: 'Métrica', bold: true, color: '#fff', fillColor: '#0099CC' },
                    { text: 'Valor', bold: true, color: '#fff', fillColor: '#0099CC' },
                  ],
                  ['Total de Ingresos', { text: `$${this.formatearMoneda(summary.totalIngresos)}`, alignment: 'right' }],
                  ['Total de Tickets', { text: `${summary.totalTickets}`, alignment: 'right' }],
                  ['Metros Activos', { text: `${summary.metrosActivos}`, alignment: 'right' }],
                  ['Ingreso Promedio/Metro', { text: `$${this.formatearMoneda(summary.ingresoPromedioPorMetro)}`, alignment: 'right' }],
                  ['Variación', { text: `${summary.variacionPorcentaje}%`, alignment: 'right' }],
                ],
              },
            },
          ],
          margin: [0, 0, 0, 20],
        },

        // Sección 3: Mejores Desempeños
        {
          text: 'TOP 5 METROS CON MAYOR DESEMPEÑO',
          style: 'sectionHeader',
          margin: [0, 20, 0, 10],
        },
        {
          layout: 'lightHorizontalLines',
          table: {
            headerRows: 1,
            widths: ['10%', '30%', '30%', '30%'],
            body: [
              [
                { text: 'Posición', bold: true, color: '#fff', fillColor: '#0099CC' },
                { text: 'Parquímetro', bold: true, color: '#fff', fillColor: '#0099CC' },
                { text: 'Ingresos', bold: true, color: '#fff', fillColor: '#0099CC' },
                { text: 'Tickets', bold: true, color: '#fff', fillColor: '#0099CC' },
              ],
              ...report.mejoresMetros.map(metro => [
                { text: `${metro.posicion}`, alignment: 'center' },
                { text: metro.alias },
                { text: `$${this.formatearMoneda(metro.ingresos)}`, alignment: 'right' },
                { text: `${metro.tickets}`, alignment: 'right' },
              ]),
            ],
          },
          margin: [0, 0, 0, 20],
        },

        // Sección 4: Alertas
        report.alertasCriticas.length > 0 ? {
          stack: [
            {
              text: 'ALERTAS CRÍTICAS',
              style: 'sectionHeader',
              margin: [0, 20, 0, 10],
            },
            ...report.alertasCriticas.map(alerta => ({
              text: `⚠️ ${alerta.mensaje}`,
              color: '#F44336',
              margin: [0, 0, 0, 5],
              fontSize: 10,
            })),
          ],
        } : {},
      ],

      styles: {
        sectionHeader: {
          fontSize: 12,
          bold: true,
          color: '#0099CC',
          borderBottom: { color: '#0099CC', width: 1 },
        },
      },
    };
  }

  private generarDocumentoOperativo(report: OperationalReportData): any {
    const meta = report._meta;
    const summary = report.summary;
    const stats = report.estadisticasValidacion;

    return {
      pageSize: 'LETTER',
      pageMargins: [40, 40, 40, 40],
      
      header: {
        columns: [
          { text: 'Parkifácil', fontSize: 18, bold: true, color: '#0099CC' },
          { text: 'REPORTE OPERATIVO', alignment: 'right', fontSize: 14, bold: true },
        ],
        margin: [40, 20, 40, 20],
        borderBottom: { color: '#0099CC', width: 2 },
      },

      footer: {
        text: `Generado el ${this.formatearFecha(meta.generadoEn)} | 
               Página {page} de {numpages}`,
        alignment: 'center',
        fontSize: 10,
        color: '#666',
      },

      content: [
        // Sección 1: Resumen
        {
          text: 'RESUMEN GENERAL',
          style: 'sectionHeader',
          margin: [0, 20, 0, 10],
        },
        {
          columns: [
            {
              layout: 'lightHorizontalLines',
              table: {
                headerRows: 1,
                widths: ['50%', '50%'],
                body: [
                  [
                    { text: 'Métrica', bold: true, color: '#fff', fillColor: '#0099CC' },
                    { text: 'Valor', bold: true, color: '#fff', fillColor: '#0099CC' },
                  ],
                  ['Total de Cortes', { text: `${summary.totalCortes}`, alignment: 'right' }],
                  ['Cortes Cerrados', { text: `${summary.cortesCerrados}`, alignment: 'right' }],
                  ['Cortes Abiertos', { text: `${summary.cortesAbiertos}`, alignment: 'right' }],
                  ['Total de Ingresos', { text: `$${this.formatearMoneda(summary.totalIngresos)}`, alignment: 'right' }],
                  ['Total de Tickets', { text: `${summary.totalTickets}`, alignment: 'right' }],
                ],
              },
            },
          ],
          margin: [0, 0, 0, 20],
        },

        // Sección 2: Estadísticas de Validación
        {
          text: 'ESTADÍSTICAS DE VALIDACIÓN',
          style: 'sectionHeader',
          margin: [0, 20, 0, 10],
        },
        {
          columns: [
            {
              layout: 'lightHorizontalLines',
              table: {
                headerRows: 1,
                widths: ['50%', '50%'],
                body: [
                  [
                    { text: 'Métrica', bold: true, color: '#fff', fillColor: '#0099CC' },
                    { text: 'Cantidad', bold: true, color: '#fff', fillColor: '#0099CC' },
                  ],
                  ['Alertas Críticas', { text: `${stats.totalAlertasCriticas}`, alignment: 'right', color: stats.totalAlertasCriticas > 0 ? '#F44336' : '#000' }],
                  ['Advertencias', { text: `${stats.totalAdvertencias}`, alignment: 'right', color: stats.totalAdvertencias > 0 ? '#FF9800' : '#000' }],
                  ['Información', { text: `${stats.totalInfo}`, alignment: 'right' }],
                  ['Tasa de Validación', { text: `${stats.tasaValidacion}%`, alignment: 'right' }],
                ],
              },
            },
          ],
          margin: [0, 0, 0, 20],
        },

        // Sección 3: Incidencias
        report.incidencias && Object.values(report.incidencias).some(v => v > 0) ? {
          stack: [
            {
              text: 'INCIDENCIAS DETECTADAS',
              style: 'sectionHeader',
              margin: [0, 20, 0, 10],
            },
            {
              layout: 'lightHorizontalLines',
              table: {
                headerRows: 1,
                widths: ['70%', '30%'],
                body: [
                  [
                    { text: 'Tipo de Incidencia', bold: true, color: '#fff', fillColor: '#0099CC' },
                    { text: 'Cantidad', bold: true, color: '#fff', fillColor: '#0099CC' },
                  ],
                  ['Cortes Abiertos >24h', { text: `${report.incidencias.cortesAbiertos24h}`, alignment: 'right' }],
                  ['Sin Desglose de Importes', { text: `${report.incidencias.sinImportes}`, alignment: 'right' }],
                  ['Con Discrepancia', { text: `${report.incidencias.conDiscrepancia}`, alignment: 'right' }],
                  ['Sin Movimiento >48h', { text: `${report.incidencias.sinMovimiento48h}`, alignment: 'right' }],
                  ['Actividad Fuera de Horario', { text: `${report.incidencias.actividad_fuera_horario}`, alignment: 'right' }],
                ],
              },
            },
          ],
          margin: [0, 0, 0, 20],
        } : {},

        // Sección 4: Alertas de Validación
        report.alertasValidacion.length > 0 ? {
          stack: [
            {
              text: 'ALERTAS DE VALIDACIÓN',
              style: 'sectionHeader',
              margin: [0, 20, 0, 10],
            },
            {
              layout: 'lightHorizontalLines',
              table: {
                headerRows: 1,
                widths: ['15%', '15%', '35%', '35%'],
                body: [
                  [
                    { text: 'Severidad', bold: true, color: '#fff', fillColor: '#0099CC' },
                    { text: 'Tipo', bold: true, color: '#fff', fillColor: '#0099CC' },
                    { text: 'Parquímetro', bold: true, color: '#fff', fillColor: '#0099CC' },
                    { text: 'Mensaje', bold: true, color: '#fff', fillColor: '#0099CC' },
                  ],
                  ...report.alertasValidacion.slice(0, 50).map(alerta => [
                    {
                      text: alerta.severidad.toUpperCase(),
                      color: this.obtenerColorSeveridad(alerta.severidad),
                      bold: true,
                      fontSize: 9,
                    },
                    { text: alerta.tipo, fontSize: 9 },
                    { text: alerta.metroAlias || '-', fontSize: 9 },
                    { text: alerta.mensaje, fontSize: 9 },
                  ]),
                ],
              },
            },
            report.alertasValidacion.length > 50 ? {
              text: `... y ${report.alertasValidacion.length - 50} alertas más`,
              fontSize: 10,
              color: '#999',
              margin: [0, 10, 0, 0],
            } : {},
          ],
        } : {},
      ],

      styles: {
        sectionHeader: {
          fontSize: 12,
          bold: true,
          color: '#0099CC',
          borderBottom: { color: '#0099CC', width: 1 },
        },
      },
    };
  }

  // ============ MÉTODOS AUXILIARES ============

  private formatearFecha(fecha: Date): string {
    const date = new Date(fecha);
    const dia = String(date.getDate()).padStart(2, '0');
    const mes = String(date.getMonth() + 1).padStart(2, '0');
    const anio = date.getFullYear();
    return `${dia}/${mes}/${anio}`;
  }

  private obtenerFechaHoy(): string {
    const hoy = new Date();
    const dia = String(hoy.getDate()).padStart(2, '0');
    const mes = String(hoy.getMonth() + 1).padStart(2, '0');
    const anio = hoy.getFullYear();
    return `${dia}-${mes}-${anio}`;
  }

  private formatearMoneda(monto: number): string {
    return new Intl.NumberFormat('es-MX', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(monto);
  }

  private obtenerColorSeveridad(severidad: string): string {
    switch (severidad) {
      case 'critica':
        return '#F44336';
      case 'advertencia':
        return '#FF9800';
      default:
        return '#4CAF50';
    }
  }
}
