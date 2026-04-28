import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, throwError, switchMap, of } from 'rxjs';
import { map, catchError, timeout } from 'rxjs/operators';
import { ReportFilters } from '../models/report-filters.model';
import { ExecutiveReportData } from '../models/executive-report.model';
import { Corte } from '../models/corte.model';
import { Importe } from '../models/importe.model';
import { ReportDataAdapterService } from './report-data-adapter.service';
import { environment } from '../../../../environments/environment';

interface ApiParquimetroRaw {
  id?: number | string;
  alias?: string;
  ubicacion?: string;
}

interface ApiCorteRaw {
  id?: number | string;
  fecha_corte?: string;
  fecha_inicio?: string;
  fecha_fin?: string | null;
  status?: boolean;
  total?: number | string;
  totalTickets?: number | string;
  parquimetro?: ApiParquimetroRaw;
}

interface ApiImporteRaw {
  id?: number | string;
  tickets?: number | string;
  importe?: number | string;
}

/**
 * ExecutiveReportService
 * 
 * Orquesta la generación de reportes ejecutivos para directores y gerentes.
 * 
 * Flujo:
 * 1. Obtiene cortes del período (mes/año)
 * 2. Obtiene desglose de importes para cada corte
 * 3. Transforma datos mediante adapter
 * 4. Retorna ExecutiveReportData completo
 */
@Injectable({
  providedIn: 'root'
})
export class ExecutiveReportService {

  private readonly API_BASE = environment.API_URL;
  private readonly http = inject(HttpClient);
  private readonly adapter = inject(ReportDataAdapterService);

  /**
   * Genera reporte ejecutivo para el período y filtros especificados
   */
  generateReport(filters: ReportFilters): Observable<ExecutiveReportData> {
    // Validar filtros
    if (!filters.fechaInicio || !filters.fechaFin) {
      return throwError(() => new Error('Rango de fechas requerido'));
    }

    // Calcular diferencia de días para ajustar timeout
    const diasEnRango = this.calcularDias(filters.fechaInicio, filters.fechaFin);
    const timeout_ms = this.calcularTimeout(diasEnRango);

    // 1. Obtener cortes
    const mes = filters.fechaInicio.getMonth() + 1;
    const anio = filters.fechaInicio.getFullYear();

    return this.http.get<ApiCorteRaw[]>(
      `${this.API_BASE}parquimetros/corte/listar?mes=${mes}&anio=${anio}`
    ).pipe(
      timeout(timeout_ms),
      map(cortesRaw => cortesRaw.map(c => this.mapCorteFromApi(c))),
      map(cortes => this.filtrarCortes(cortes, filters)),
      
      // 2. Para cada corte, obtener importes
      switchMap(cortes => {
        if (cortes.length === 0) {
          // Si no hay cortes, retornar estructura vacía
          return of({ cortes: [], importesByCorte: new Map() });
        }

        // Obtener importes en paralelo
        const importesRequests = cortes.map(corte =>
          this.http.get<Importe[]>(
            `${this.API_BASE}parquimetros/corte/importe/${corte.id}`
          ).pipe(
            map((importesRaw: ApiImporteRaw[]) => importesRaw.map((i, idx) => this.mapImporteFromApi(i, idx, corte.id))),
            catchError(() => of([])) // Si falla, retornar array vacío
          )
        );

        return forkJoin(importesRequests).pipe(
          map(importesArrays => {
            const importesByCorte = new Map<number, Importe[]>();
            cortes.forEach((corte, index) => {
              importesByCorte.set(corte.id, importesArrays[index] || []);
            });
            return { cortes, importesByCorte };
          })
        );
      }),

      // 3. Transformar a ExecutiveReportData
      map(({ cortes, importesByCorte }) => {
        return this.adapter.transformToExecutiveReport(
          cortes,
          importesByCorte,
          filters
        );
      }),

      // 4. Actualizar metadatos
      map(report => {
        report._meta.generadoPor = 'executive-report-service'; // TODO: obtener usuario actual
        report._meta.tiempoGeneracion = Date.now();
        return report;
      }),

      catchError(error => {
        console.error('Error generating executive report:', error);
        return throwError(() => new Error(
          `Error al generar reporte ejecutivo: ${error.message}`
        ));
      })
    );
  }

  // ============ MÉTODOS PRIVADOS ============

  private filtrarCortes(cortes: Corte[], filters: ReportFilters): Corte[] {
    let filtradas = [...cortes];

    // Filtrar por fecha
    filtradas = filtradas.filter(c => {
      const fecha = new Date(c.fechaCorte);
      return fecha >= filters.fechaInicio && fecha <= filters.fechaFin;
    });

    // Filtrar por parquímetros (si se especificaron)
    if (filters.parquimetroIds && filters.parquimetroIds.length > 0) {
      filtradas = filtradas.filter(c =>
        filters.parquimetroIds!.includes(c.idParquimetro)
      );
    }

    // Filtrar por estado
    if (!filters.incluirAbiertos) {
      filtradas = filtradas.filter(c => c.estado !== 'abierto');
    }
    if (!filters.incluirAnulados) {
      filtradas = filtradas.filter(c => c.estado !== 'anulado');
    }

    // Filtrar solo con movimiento si se especifica
    if (filters.soloConMovimiento) {
      filtradas = filtradas.filter(c => (c.totalIngresos || 0) > 0);
    }

    return filtradas;
  }

  private calcularDias(fecha1: Date, fecha2: Date): number {
    const tiempo = Math.abs(fecha2.getTime() - fecha1.getTime());
    return Math.ceil(tiempo / (1000 * 60 * 60 * 24));
  }

  private calcularTimeout(dias: number): number {
    // Tiempos según rango:
    // 0-30 días: 5 segundos
    // 31-90 días: 15 segundos
    // 91-180 días: 30 segundos
    if (dias <= 30) return 5000;
    if (dias <= 90) return 15000;
    if (dias <= 180) return 30000;
    return 60000; // máximo 60 segundos
  }

  private mapCorteFromApi(raw: ApiCorteRaw): Corte {
    const idParquimetro = raw?.parquimetro?.id ?? 0;
    const alias = raw?.parquimetro?.alias ?? `PM-${idParquimetro}`;
    const fechaCorte = raw?.fecha_corte ?? raw?.fecha_inicio ?? new Date().toISOString();
    const fechaCierre = raw?.fecha_fin ?? null;
    const status = raw?.status;

    let estado: 'abierto' | 'cerrado' | 'anulado' = 'cerrado';
    if (status === false) {
      estado = 'anulado';
    } else if (!fechaCierre) {
      estado = 'abierto';
    }

    return {
      id: Number(raw?.id ?? 0),
      idParquimetro: Number(idParquimetro),
      alias,
      fechaCorte: new Date(fechaCorte),
      fechaCierre: fechaCierre ? new Date(fechaCierre) : undefined,
      totalIngresos: Number(raw?.total ?? 0),
      cantidad: Number(raw?.totalTickets ?? 0),
      estado,
      zona: raw?.parquimetro?.ubicacion ?? undefined,
    };
  }

  private mapImporteFromApi(raw: ApiImporteRaw, idx: number, idCorte: number): Importe {
    const tickets = Number(raw?.tickets ?? 0);
    const importe = Number(raw?.importe ?? 0);
    return {
      id: Number(raw?.id ?? idx + 1),
      idCorte,
      denominacion: `registro-${idx + 1}`,
      cantidad: tickets,
      monto: importe,
      total: importe,
      orden: idx + 1,
    };
  }
}
