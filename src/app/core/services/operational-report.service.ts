import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, EMPTY, forkJoin, of } from 'rxjs';
import { expand, map, reduce } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import * as pdfMake from 'pdfmake/build/pdfmake';
import * as pdfFonts from 'pdfmake/build/vfs_fonts';
import {
  CorteOperativo,
  FiltrosReporte,
  ResumenEstadistico,
} from '../../reports/operational/models/operational-report.models';

(pdfMake as any).vfs = pdfFonts.vfs;

export interface OperationalReportResponse {
  cortes: CorteOperativo[];
  estadisticas: ResumenEstadistico;
  timestamp: Date;
}

interface OperationalV2Response {
  cuts?: OperationalV2Cut[];
}

interface OperationalV2Cut {
  cutId?: number;
  meterCode?: string;
  zoneName?: string;
  openedAt?: string | number;
  closedAt?: string | number | null;
  status?: string;
  expectedAmount?: number;
  ticketsCount?: number;
  operatorName?: string | null;
  differenceAmount?: number;
  differencePct?: number;
}

/**
 * OperationalReportService
 * 
 * Servicio encargado de:
 * - Obtener datos de cortes operativos
 * - Aplicar filtros
 * - Generar reportes y estadísticas
 * - Exportar datos
 */
@Injectable({
  providedIn: 'root'
})
export class OperationalReportService {

  private readonly apiBase = environment.API_URL;
  private readonly defaultPageSize = 500;
  private readonly maxPagesToFetch = 50;

  constructor(private http: HttpClient) { }

  /**
   * Obtiene el reporte operativo con los filtros especificados
   */
  getOperationalReport(filtros?: FiltrosReporte): Observable<OperationalReportResponse> {
    const dateRange = this.resolveDateRange(filtros);
    const payloadBase: any = {
      startDate: dateRange.startDate,
      endDate: dateRange.endDate,
      includeOpenCuts: true,
      includeCancelledCuts: true,
      size: filtros?.pageSize ?? this.defaultPageSize,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Mexico_City',
    };

    if (filtros?.parquimetros && filtros.parquimetros.length > 0) {
      payloadBase.meterIds = filtros.parquimetros;
    }

    const hasExplicitPagination = filtros?.pageNumber !== undefined;

    const cuts$ = hasExplicitPagination
      ? this.fetchSinglePage({ ...payloadBase, page: filtros?.pageNumber ?? 0 })
      : this.fetchAllPages(payloadBase);

    return cuts$.pipe(
      map(cuts => cuts.map(c => this.mapV2Cut(c))),
      map(cortes => this.applyFilters(cortes, filtros)),
      map(cortes => ({
        cortes,
        estadisticas: this.calculateStats(cortes),
        timestamp: new Date(),
      }))
    );
  }

  private fetchSinglePage(payload: any): Observable<OperationalV2Cut[]> {
    return this.http
      .post<OperationalV2Response>(`${this.apiBase}reportes/v2/operativo`, payload)
      .pipe(map(response => response?.cuts || []));
  }

  private fetchAllPages(payloadBase: any): Observable<OperationalV2Cut[]> {
    const size = Math.max(1, Math.min(this.defaultPageSize, Number(payloadBase.size || this.defaultPageSize)));
    const firstPayload = { ...payloadBase, page: 0, size };

    return this.http.post<OperationalV2Response>(`${this.apiBase}reportes/v2/operativo`, firstPayload).pipe(
      expand((response, index) => {
        const currentCuts = response?.cuts || [];
        const nextPage = index + 1;
        const shouldContinue = currentCuts.length === size && nextPage < this.maxPagesToFetch;

        if (!shouldContinue) {
          return EMPTY;
        }

        return this.http.post<OperationalV2Response>(`${this.apiBase}reportes/v2/operativo`, {
          ...payloadBase,
          page: nextPage,
          size,
        });
      }),
      map(response => response?.cuts || []),
      reduce((acc, pageCuts) => acc.concat(pageCuts), [] as OperationalV2Cut[])
    );
  }

  /**
   * Obtiene un corte específico
   */
  getCorteDetalle(id: number): Observable<CorteOperativo> {
    return this.getOperationalReport().pipe(
      map(data => data.cortes.find(c => c.id === id) as CorteOperativo)
    );
  }

  /**
   * Obtiene las estadísticas resumidas
   */
  getEstadisticas(filtros?: FiltrosReporte): Observable<ResumenEstadistico> {
    return this.getOperationalReport(filtros).pipe(map(r => r.estadisticas));
  }

  /**
   * Obtiene análisis de tendencias
   */
  getTrendData(filtros?: FiltrosReporte): Observable<any> {
    return this.getOperationalReport(filtros).pipe(
      map(r => {
        const mapByDate = new Map<string, { ingresos: number; cantidad: number }>();
        r.cortes.forEach(c => {
          const key = new Date(c.fechaCorte).toISOString().split('T')[0];
          if (!mapByDate.has(key)) {
            mapByDate.set(key, { ingresos: 0, cantidad: 0 });
          }
          const current = mapByDate.get(key)!;
          current.ingresos += c.totalIngresos || 0;
          current.cantidad += c.cantidad || 0;
        });

        return Array.from(mapByDate.entries()).map(([fecha, data]) => ({
          fecha,
          ingresos: data.ingresos,
          cantidad: data.cantidad,
          promedio: data.cantidad > 0 ? data.ingresos / data.cantidad : 0,
        }));
      })
    );
  }

  /**
   * Obtiene análisis de discrepancias
   */
  getDiscrepancies(filtros?: FiltrosReporte): Observable<any> {
    return this.getOperationalReport(filtros).pipe(
      map(r => r.cortes.filter(c => (c.discrepancia?.porcentaje || 0) > 0))
    );
  }

  /**
   * Exporta los datos a Excel
   */
  exportReport(cortes: CorteOperativo[], filtros?: FiltrosReporte): Observable<Blob> {
    const header = 'id,alias,fechaCorte,estado,totalIngresos,cantidad';
    const rows = cortes.map(c => [
      c.id,
      c.alias,
      new Date(c.fechaCorte).toISOString(),
      c.estado,
      c.totalIngresos,
      c.cantidad,
    ].join(','));
    const csv = [header, ...rows].join('\n');
    return of(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  }

  /**
   * Descarga el reporte en PDF
   */
  downloadPDF(cortes: CorteOperativo[], filtros?: FiltrosReporte): Observable<Blob> {
    return new Observable<Blob>((observer) => {
      try {
        const totalIngresos = cortes.reduce((a, c) => a + (c.totalIngresos || 0), 0);
        const bodyRows = cortes.length > 0
          ? cortes.map((c) => [
              String(c.id),
              c.alias || '-',
              c.zona || '-',
              this.formatDate(c.fechaCorte),
              c.estado,
              this.formatMoney(c.totalIngresos || 0),
              String(c.cantidad || 0),
            ])
          : [[
              '-',
              'Sin datos para el rango seleccionado',
              '-',
              '-',
              '-',
              this.formatMoney(0),
              '0',
            ]];

        const docDefinition: any = {
          pageSize: 'LETTER',
          pageOrientation: 'landscape',
          pageMargins: [20, 20, 20, 20],
          content: [
            { text: 'Reporte Operativo', fontSize: 16, bold: true, margin: [0, 0, 0, 8] },
            {
              text: `Generado: ${this.formatDate(new Date())} | Cortes: ${cortes.length} | Ingresos: ${this.formatMoney(totalIngresos)}`,
              fontSize: 10,
              margin: [0, 0, 0, 12],
            },
            {
              table: {
                headerRows: 1,
                widths: [40, '*', '*', 90, 70, 90, 60],
                body: [
                  [
                    { text: 'ID', bold: true },
                    { text: 'Parquimetro', bold: true },
                    { text: 'Zona', bold: true },
                    { text: 'Fecha', bold: true },
                    { text: 'Estado', bold: true },
                    { text: 'Ingresos', bold: true },
                    { text: 'Tickets', bold: true },
                  ],
                  ...bodyRows,
                ],
              },
              layout: 'lightHorizontalLines',
            },
          ],
          defaultStyle: {
            fontSize: 9,
          },
        };

        (pdfMake as any).createPdf(docDefinition).getBlob((blob: Blob) => {
          observer.next(blob);
          observer.complete();
        });
      } catch (error) {
        observer.error(error);
      }
    });
  }

  /**
   * Genera reporte en CSV
   */
  exportCSV(cortes: CorteOperativo[], filtros?: FiltrosReporte): Observable<Blob> {
    return this.exportReport(cortes, filtros);
  }

  /**
   * Valida discrepancias automáticamente
   */
  validateDiscrepancies(corteId: number): Observable<any> {
    return this.getCorteDetalle(corteId).pipe(
      map(corte => ({
        corteId,
        valido: (corte.discrepancia?.porcentaje || 0) <= 0.5,
        porcentaje: corte.discrepancia?.porcentaje || 0,
      }))
    );
  }

  /**
   * Genera certificación de corte
   */
  generateCertificate(corteId: number): Observable<Blob> {
    return this.getCorteDetalle(corteId).pipe(
      map(c => {
        const text = [
          'Certificado de Corte',
          `Corte: ${c.id}`,
          `Parquimetro: ${c.alias}`,
          `Monto: ${c.totalIngresos}`,
          `Fecha: ${new Date(c.fechaCorte).toISOString()}`,
        ].join('\n');
        return new Blob([text], { type: 'text/plain;charset=utf-8' });
      })
    );
  }

  /**
   * Obtiene datos para comparación de períodos
   */
  comparePeriods(fechaInicio1: Date, fechaFin1: Date, fechaInicio2: Date, fechaFin2: Date): Observable<any> {
    return forkJoin([
      this.getOperationalReport({ fechaInicio: fechaInicio1, fechaFin: fechaFin1 }),
      this.getOperationalReport({ fechaInicio: fechaInicio2, fechaFin: fechaFin2 }),
    ]).pipe(
      map(([p1, p2]) => {
        const total1 = p1.cortes.reduce((a, c) => a + (c.totalIngresos || 0), 0);
        const total2 = p2.cortes.reduce((a, c) => a + (c.totalIngresos || 0), 0);
        return {
          periodo1: { fechaInicio: fechaInicio1, fechaFin: fechaFin1, totalIngresos: total1, totalCortes: p1.cortes.length, promedio: p1.cortes.length ? total1 / p1.cortes.length : 0 },
          periodo2: { fechaInicio: fechaInicio2, fechaFin: fechaFin2, totalIngresos: total2, totalCortes: p2.cortes.length, promedio: p2.cortes.length ? total2 / p2.cortes.length : 0 },
          variacion: {
            ingresosAbsoluto: total2 - total1,
            ingresosRelativo: total1 ? ((total2 - total1) / total1) * 100 : 0,
            cortesAbsoluto: p2.cortes.length - p1.cortes.length,
            cortesRelativo: p1.cortes.length ? ((p2.cortes.length - p1.cortes.length) / p1.cortes.length) * 100 : 0,
          },
        };
      })
    );
  }

  /**
   * Obtiene la lista de zonas disponibles
   */
  getZones(): Observable<Array<{ label: string; value: string }>> {
    return this.http.get<Array<{ label: string; value: string }>>(`${this.apiBase}reportes/v2/zonas`);
  }

  /**
   * Obtiene la lista de parquímetros activos
   */
  getParquimetros(): Observable<Array<{ id: number; label: string; value: number }>> {
    return this.http.get<Array<{ id: number; label: string; value: number }>>(`${this.apiBase}reportes/v2/parquimetros`);
  }

  private mapV2Cut(raw: OperationalV2Cut): CorteOperativo {
    const estado = this.mapEstado(raw?.status);
    const fechaCorteDate = this.parseBackendDate(raw?.openedAt);
    const fechaCierreDate = this.parseBackendDate(raw?.closedAt);
    const difference = Number(raw?.differenceAmount ?? 0);
    const differencePct = Number(raw?.differencePct ?? 0);

    return {
      id: Number(raw?.cutId ?? 0),
      alias: raw?.meterCode || 'Sin alias',
      zona: raw?.zoneName || undefined,
      fechaCorte: fechaCorteDate,
      fechaCierre: fechaCierreDate || undefined,
      estado,
      totalIngresos: Number(raw?.expectedAmount ?? 0),
      cantidad: Number(raw?.ticketsCount ?? 0),
      usuarioResponsable: raw?.operatorName || undefined,
      discrepancia: Math.abs(difference) > 0
        ? {
            cantidad: difference,
            porcentaje: differencePct,
            descripcion: `Diferencia de ${difference.toFixed(2)}`,
          }
        : undefined,
    };
  }

  private mapEstado(status?: string): 'abierto' | 'cerrado' | 'anulado' {
    const normalized = (status || '').toUpperCase();
    if (normalized === 'OPEN') return 'abierto';
    if (normalized === 'CANCELLED' || normalized === 'INACTIVE') return 'anulado';
    return 'cerrado';
  }

  private parseBackendDate(value?: string | number | null): Date {
    if (value === null || value === undefined || value === '') {
      return new Date();
    }

    if (typeof value === 'number') {
      const millis = value > 1_000_000_000_000 ? value : value * 1000;
      return new Date(millis);
    }

    const asNumber = Number(value);
    if (!Number.isNaN(asNumber)) {
      const millis = asNumber > 1_000_000_000_000 ? asNumber : asNumber * 1000;
      return new Date(millis);
    }

    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
  }

  private resolveDateRange(filtros?: FiltrosReporte): { startDate: string; endDate: string } {
    const now = new Date();
    const fallbackStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const start = filtros?.fechaInicio ? new Date(filtros.fechaInicio) : fallbackStart;
    const end = filtros?.fechaFin ? new Date(filtros.fechaFin) : now;
    return {
      startDate: this.toIsoDate(start),
      endDate: this.toIsoDate(end),
    };
  }

  private toIsoDate(value: Date): string {
    const date = new Date(value);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private applyFilters(cortes: CorteOperativo[], filtros?: FiltrosReporte): CorteOperativo[] {
    if (!filtros) return cortes;

    return cortes.filter(c => {
      if (filtros.fechaInicio && new Date(c.fechaCorte) < filtros.fechaInicio) return false;
      if (filtros.fechaFin && new Date(c.fechaCorte) > filtros.fechaFin) return false;
      if (filtros.estado && c.estado !== filtros.estado) return false;
      if (filtros.zona && (c.zona || '').toLowerCase() !== filtros.zona.toLowerCase()) return false;
      if (filtros.conDiscrepancias && !(c.discrepancia && c.discrepancia.porcentaje > 0)) return false;
      return true;
    });
  }

  private calculateStats(cortes: CorteOperativo[]): ResumenEstadistico {
    const totalCortes = cortes.length;
    const cortesAbiertos = cortes.filter(c => c.estado === 'abierto').length;
    const cortesCerrados = cortes.filter(c => c.estado === 'cerrado').length;
    const cortesAnulados = cortes.filter(c => c.estado === 'anulado').length;
    const totalIngresos = cortes.reduce((acc, c) => acc + (c.totalIngresos || 0), 0);
    const promedioPorCorte = totalCortes ? totalIngresos / totalCortes : 0;
    const cortesConDiscrepancia = cortes.filter(c => (c.discrepancia?.porcentaje || 0) > 0).length;
    const porcentajeDiscrepancia = totalCortes ? (cortesConDiscrepancia / totalCortes) * 100 : 0;
    const porZona = cortes.reduce((acc, c) => {
      const zona = (c.zona || 'Sin zona').trim() || 'Sin zona';
      acc[zona] = (acc[zona] || 0) + 1;
      return acc;
    }, {} as { [zona: string]: number });

    return {
      totalCortes,
      cortesAbiertos,
      cortesCerrados,
      cortesAnulados,
      totalIngresos,
      promedioPorCorte,
      cortesConDiscrepancia,
      porcentajeDiscrepancia,
      porEstado: {
        abierto: cortesAbiertos,
        cerrado: cortesCerrados,
        anulado: cortesAnulados,
      },
      porZona,
    };
  }

  private formatDate(value: Date): string {
    const date = new Date(value);
    return `${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')}/${date.getFullYear()}`;
  }

  private formatMoney(value: number): string {
    return value.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });
  }

}
