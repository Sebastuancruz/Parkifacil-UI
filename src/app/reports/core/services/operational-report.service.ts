import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, from, of, throwError } from 'rxjs';
import { map, catchError, switchMap, timeout, tap } from 'rxjs/operators';
import { ReportFilters, OperationalReportData, Corte, Importe } from '../models';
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

interface ApiZoneRaw {
  label?: string;
  value?: string;
  nombre?: string;
  zona?: string;
  zoneName?: string;
}

/**
 * OperationalReportService
 * 
 * Orquesta la generación de reportes operativos para supervisores y técnicos.
 * 
 * Flujo:
 * 1. Obtiene cortes del período especificado
 * 2. Obtiene desglose de importes para validación
 * 3. Ejecuta validaciones operativas (discrepancias, alertas)
 * 4. Transforma a OperationalReportData con incidencias
 */
@Injectable({
  providedIn: 'root'
})
export class OperationalReportService {

  private readonly API_BASE = environment.API_URL;
  private readonly http = inject(HttpClient);
  private readonly adapter = inject(ReportDataAdapterService);

  /**
   * Genera reporte operativo con validaciones y alertas detalladas
   */
  generateReport(filters: ReportFilters): Observable<OperationalReportData> {
    // Validar filtros
    if (!filters.fechaInicio || !filters.fechaFin) {
      return throwError(() => new Error('Rango de fechas requerido'));
    }

    // Calcular timeout según rango de días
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

      // 2. Obtener importes para cada corte
      switchMap(cortes => {
        if (cortes.length === 0) {
          return of({ cortes: [], importesByCorte: new Map() });
        }

        const importesRequests = cortes.map(corte =>
          this.http.get<Importe[]>(
            `${this.API_BASE}parquimetros/corte/importe/${corte.id}`
          ).pipe(
            map((importesRaw: ApiImporteRaw[]) => importesRaw.map((i, idx) => this.mapImporteFromApi(i, idx, corte.id))),
            catchError(() => of([])) // Si falla, retornar vacío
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

      // 3. Ejecutar validaciones operativas
      map(({ cortes, importesByCorte }) => {
        // Enriquecer cortes con información de validación
        const cortesEnriquecidos = this.enriquecerConValidaciones(
          cortes,
          importesByCorte
        );
        return { cortes: cortesEnriquecidos, importesByCorte };
      }),

      // 4. Transformar a OperationalReportData
      map(({ cortes, importesByCorte }) => {
        return this.adapter.transformToOperationalReport(
          cortes,
          importesByCorte,
          filters
        );
      }),

      // 5. Actualizar metadatos
      map(report => {
        report._meta.generadoPor = 'operational-report-service'; // TODO: obtener usuario actual
        report._meta.tiempoGeneracion = Date.now();
        return report;
      }),

      catchError(error => {
        console.error('Error generating operational report:', error);
        return throwError(() => new Error(
          `Error al generar reporte operativo: ${error.message}`
        ));
      })
    );
  }

  /**
   * Valida integridad de un corte específico
   * Útil para validaciones puntuales o en tiempo real
   */
  validarCorte(corte: Corte, importes: Importe[]): {
    isValid: boolean;
    errors: string[];
    warnings: string[];
  } {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Validación 1: Corte abierto > 24 horas
    if (corte.estado === 'abierto') {
      const horasAbiertas = (Date.now() - new Date(corte.fechaCorte).getTime()) / (1000 * 60 * 60);
      if (horasAbiertas > 24) {
        errors.push(`Corte ${corte.alias} abierto hace ${Math.round(horasAbiertas)} horas`);
      }
    }

    // Validación 2: Sin desglose de importes si está cerrado
    if (corte.estado === 'cerrado' && (!importes || importes.length === 0)) {
      errors.push(`Corte ${corte.alias} cerrado sin desglose de importes`);
    }

    // Validación 3: Discrepancia entre total y suma de importes
    const sumaImportes = importes?.reduce((sum, i) => sum + (i.total || 0), 0) || 0;
    const discrepancia = Math.abs(corte.totalIngresos - sumaImportes);
    const discrepanciaPorcentaje = corte.totalIngresos > 0 
      ? (discrepancia / corte.totalIngresos) * 100 
      : 0;

    if (discrepanciaPorcentaje > 0.5) {
      errors.push(
        `Discrepancia en ${corte.alias}: ${discrepancia} 
         (${discrepanciaPorcentaje.toFixed(2)}%)`
      );
    } else if (discrepanciaPorcentaje > 0.01) {
      warnings.push(
        `Pequeña discrepancia en ${corte.alias}: ${discrepanciaPorcentaje.toFixed(4)}%`
      );
    }

    // Validación 4: Monto inusualmente alto o bajo
    if (corte.totalIngresos < 0) {
      errors.push(`${corte.alias} tiene monto negativo: ${corte.totalIngresos}`);
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
    };
  }

  // ============ MÉTODOS PRIVADOS ============

  private filtrarCortes(cortes: Corte[], filters: ReportFilters): Corte[] {
    let filtradas = [...cortes];

    // Filtrar por fecha
    filtradas = filtradas.filter(c => {
      const fecha = new Date(c.fechaCorte);
      return fecha >= filters.fechaInicio && fecha <= filters.fechaFin;
    });

    // Filtrar por parquímetros si se especificaron
    if (filters.parquimetroIds && filters.parquimetroIds.length > 0) {
      filtradas = filtradas.filter(c =>
        filters.parquimetroIds!.includes(c.idParquimetro)
      );
    }

    // Incluir/excluir estados según filtros
    if (!filters.incluirAbiertos) {
      filtradas = filtradas.filter(c => c.estado !== 'abierto');
    }
    if (!filters.incluirAnulados) {
      filtradas = filtradas.filter(c => c.estado !== 'anulado');
    }

    return filtradas;
  }

  private enriquecerConValidaciones(
    cortes: Corte[],
    importesByCorte: Map<number, Importe[]>
  ): Corte[] {
    return cortes.map(corte => {
      const importes = importesByCorte.get(corte.id) || [];
      void this.validarCorte(corte, importes);
      
      // Agregar información de validación al corte
      return {
        ...corte,
        // Campos virtuales (se usan en el adapter después)
      };
    });
  }

  private calcularDias(fecha1: Date, fecha2: Date): number {
    const tiempo = Math.abs(fecha2.getTime() - fecha1.getTime());
    return Math.ceil(tiempo / (1000 * 60 * 60 * 24));
  }

  private calcularTimeout(dias: number): number {
    // Tiempos según rango
    if (dias <= 30) return 5000;
    if (dias <= 90) return 15000;
    if (dias <= 180) return 30000;
    return 60000;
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

  // ============ MÉTODOS PÚBLICOS LEGACY ============

  getOperationalReport(filtros: any): Observable<any> {
    const now = new Date();
    const defaultStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const defaultEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    // Convertir Date a string YYYY-MM-DD para LocalDate del backend
    const toLocalDateString = (date: Date): string => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };

    const startDate = filtros?.startDate
      ? toLocalDateString(filtros.startDate)
      : filtros?.fechaInicio
        ? toLocalDateString(filtros.fechaInicio)
        : toLocalDateString(defaultStart);
    const endDate = filtros?.endDate
      ? toLocalDateString(filtros.endDate)
      : filtros?.fechaFin
        ? toLocalDateString(filtros.fechaFin)
        : toLocalDateString(defaultEnd);

    const selectedEstado: string | null = filtros?.estado ?? null;
    const meterIds: number[] = filtros?.meterIds ?? filtros?.parquimetros ?? [];

    // Backend DTO: startDate, endDate, meterIds, includeOpenCuts, includeCancelledCuts
    const payload: any = {
      startDate,
      endDate,
      meterIds,
      includeOpenCuts: filtros?.includeOpenCuts ?? selectedEstado !== 'cerrado',
      includeCancelledCuts: filtros?.includeCancelledCuts ?? selectedEstado === 'anulado',
    };

    return this.http.post(
      `${this.API_BASE}reportes/v2/operativo`,
      payload
    ).pipe(
      timeout(30000),
      map((response: any) => {
        // Convertir respuesta a formato esperado por el componente
        return this.mapOperationalReportResponse(response, filtros);
      }),
      catchError(error => {
        console.error('❌ Error en getOperationalReport:', error);
        console.error('Error status:', error?.status);
        console.error('Error statusText:', error?.statusText);
        console.error('Error response:', error?.error);
        return throwError(() => new Error(
          `Error al generar reporte operativo: ${error.message}`
        ));
      })
    );
  }

  /**
   * Convierte respuesta JSON del backend a formato esperado por el componente
   */
  private mapOperationalReportResponse(response: any, filtros: any): any {
    try {
      const metadata = response?.metadata || {};
      const controlsSummary = response?.controlsSummary || {};
      const cutsRaw = response?.cuts || [];

      const mapStatus = (status: string | undefined): 'abierto' | 'cerrado' | 'anulado' => {
        switch ((status || '').toUpperCase()) {
          case 'OPEN':
            return 'abierto';
          case 'CANCELLED':
            return 'anulado';
          default:
            return 'cerrado';
        }
      };

      const parseDate = (value?: string | number | null): Date | undefined => {
        if (value === undefined || value === null || value === '') {
          return undefined;
        }

        // TODO (deuda tecnica): unificar contrato de fechas con backend.
        // Actualmente reportes v2 entrega epoch seconds, mientras otros modulos
        // usan ISO/string; centralizar serializacion y parseo en una convencion unica.
        if (typeof value === 'number') {
          // Backend v2 serializa OffsetDateTime como epoch seconds.
          const epochMillis = value < 1_000_000_000_000 ? value * 1000 : value;
          const date = new Date(epochMillis);
          return Number.isNaN(date.getTime()) ? undefined : date;
        }

        if (/^\d+(\.\d+)?$/.test(value)) {
          const numericValue = Number(value);
          if (Number.isFinite(numericValue)) {
            const epochMillis = numericValue < 1_000_000_000_000 ? numericValue * 1000 : numericValue;
            const date = new Date(epochMillis);
            return Number.isNaN(date.getTime()) ? undefined : date;
          }
        }

        const date = new Date(value);
        return Number.isNaN(date.getTime()) ? undefined : date;
      };

      const atStartOfDay = (value?: Date): Date | undefined => {
        if (!value) {
          return undefined;
        }
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) {
          return undefined;
        }
        date.setHours(0, 0, 0, 0);
        return date;
      };

      const atEndOfDay = (value?: Date): Date | undefined => {
        if (!value) {
          return undefined;
        }
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) {
          return undefined;
        }
        date.setHours(23, 59, 59, 999);
        return date;
      };

      const toNumber = (value: unknown): number => {
        const n = Number(value ?? 0);
        return Number.isFinite(n) ? n : 0;
      };

      const rangoInicio = atStartOfDay(filtros?.fechaInicio ?? filtros?.startDate);
      const rangoFin = atEndOfDay(filtros?.fechaFin ?? filtros?.endDate);

      let cortes = cutsRaw.map((cut: any) => {
        const expectedAmount = toNumber(cut?.expectedAmount);
        const declaredAmount = toNumber(cut?.declaredAmount);
        const differenceAmount = toNumber(cut?.differenceAmount);
        const differencePct = toNumber(cut?.differencePct);
        const estado = mapStatus(cut?.status);
        const openedAt = parseDate(cut?.openedAt);
        const closedAt = parseDate(cut?.closedAt);

        // Fecha de corte preferente: cierre (si existe) y luego apertura.
        const fechaCorte = closedAt || openedAt || new Date();

        const mapped: any = {
          id: toNumber(cut?.cutId),
          idParquimetro: toNumber(cut?.meterId),
          alias: cut?.meterCode || `PM-${cut?.meterId ?? ''}`,
          zona: cut?.zoneName || 'Sin zona',
          estado,
          fechaCorte,
          fechaCierre: closedAt,
          cantidad: toNumber(cut?.ticketsCount),
          totalIngresos: expectedAmount,
          usuarioResponsable: cut?.operatorName,
          statusControl: cut?.controlStatus,
          montoDeclarado: declaredAmount,
          diferencia: differenceAmount,
          diferenciaPct: differencePct,
        };

        if (differenceAmount !== 0 || differencePct !== 0) {
          mapped.discrepancia = {
            esperado: expectedAmount,
            actual: declaredAmount,
            cantidad: differenceAmount,
            diferencia: differenceAmount,
            porcentaje: differencePct,
          };
        }

        return mapped;
      });

      // Seguridad adicional: mantener el rango de fechas también en frontend.
      if (rangoInicio || rangoFin) {
        cortes = cortes.filter((c: any) => {
          const fecha = c?.fechaCorte ? new Date(c.fechaCorte) : undefined;
          if (!fecha || Number.isNaN(fecha.getTime())) {
            return false;
          }
          if (rangoInicio && fecha < rangoInicio) {
            return false;
          }
          if (rangoFin && fecha > rangoFin) {
            return false;
          }
          return true;
        });
      }

      if (filtros?.zona) {
        cortes = cortes.filter((c: any) => c.zona === filtros.zona);
      }
      if (filtros?.estado) {
        cortes = cortes.filter((c: any) => c.estado === filtros.estado);
      }
      if (filtros?.conDiscrepancias) {
        cortes = cortes.filter((c: any) => !!c.discrepancia);
      }

      const totalCortes = cortes.length;
      const cortesAbiertos = cortes.filter((c: any) => c.estado === 'abierto').length;
      const cortesCerrados = cortes.filter((c: any) => c.estado === 'cerrado').length;
      const cortesAnulados = cortes.filter((c: any) => c.estado === 'anulado').length;
      const totalIngresos = cortes.reduce((sum: number, c: any) => sum + toNumber(c.totalIngresos), 0);
      const cortesConDiscrepancia = cortes.filter((c: any) => !!c.discrepancia).length;

      const porZona: Record<string, number> = {};
      cortes.forEach((c: any) => {
        const zona = c.zona || 'Sin zona';
        porZona[zona] = (porZona[zona] || 0) + 1;
      });

      const estadisticas = {
        totalCortes,
        cortesAbiertos,
        cortesCerrados,
        cortesAnulados,
        totalIngresos,
        promedioPorCorte: totalCortes ? totalIngresos / totalCortes : 0,
        cortesConDiscrepancia,
        porcentajeDiscrepancia: totalCortes ? (cortesConDiscrepancia / totalCortes) * 100 : 0,
        porEstado: {
          abierto: cortesAbiertos,
          cerrado: cortesCerrados,
          anulado: cortesAnulados,
        },
        porZona,
        // Compatibilidad con payload backend por si algún widget lo usa directamente
        controlsSummary: {
          totalCuts: toNumber(controlsSummary.totalCuts),
          openCuts: toNumber(controlsSummary.openCuts),
          closedCuts: toNumber(controlsSummary.closedCuts),
          cancelledCuts: toNumber(controlsSummary.cancelledCuts),
          cutsWithDifference: toNumber(controlsSummary.cutsWithDifference),
          incidentsCount: toNumber(controlsSummary.incidentsCount),
          compliancePct: toNumber(controlsSummary.compliancePct),
          avgCloseMinutes: toNumber(controlsSummary.avgCloseMinutes),
        },
      };

      return {
        metadata,
        estadisticas,
        cortes,
      };
    } catch (error) {
      console.error('❌ Error mapeando respuesta:', error);
      return {
        metadata: {},
        estadisticas: {},
        cortes: [],
      };
    }
  }

  downloadPDF(cortes: any[], filtros: any): Observable<Blob> {
    return this.http.post(
      `${this.API_BASE}reportes/operativo/pdf`,
      { cortes, filtros },
      { responseType: 'blob' }
    );
  }

  exportReport(cortes: any[], filtros: any): Observable<Blob> {
    const safeCortes = Array.isArray(cortes) ? cortes : [];

    const formatDate = (value?: Date | string): string => {
      if (!value) {
        return '-';
      }
      const date = new Date(value);
      if (Number.isNaN(date.getTime())) {
        return '-';
      }
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = date.getFullYear();
      return `${day}/${month}/${year}`;
    };

    const formatCurrency = (value?: number): string => {
      const amount = Number(value ?? 0);
      return new Intl.NumberFormat('es-MX', {
        style: 'currency',
        currency: 'MXN',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(Number.isFinite(amount) ? amount : 0);
    };

    const totalIngresos = safeCortes.reduce((sum: number, cut: any) => sum + Number(cut?.totalIngresos ?? 0), 0);
    const generatedAt = formatDate(new Date());
    const hasRange = !!filtros?.fechaInicio || !!filtros?.fechaFin;
    const periodLine = hasRange
      ? `Periodo: ${formatDate(filtros?.fechaInicio)} a ${formatDate(filtros?.fechaFin)}`
      : '';

    return from(import('exceljs')).pipe(
      switchMap((ExcelJS: any) => {
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Reporte Operativo');

        worksheet.columns = [
          { header: 'ID', key: 'id', width: 10 },
          { header: 'Fecha', key: 'fecha', width: 14 },
          { header: 'Parquimetro', key: 'parquimetro', width: 30 },
          { header: 'Ingresos', key: 'ingresos', width: 16 },
          { header: 'Tickets', key: 'tickets', width: 12 },
          { header: 'Estado', key: 'estado', width: 14 },
        ];

        worksheet.mergeCells('A1:F1');
        worksheet.getCell('A1').value = 'Reporte Operativo';
        worksheet.getCell('A1').font = { size: 18, bold: true };

        worksheet.mergeCells('A2:F2');
        worksheet.getCell('A2').value = `Generado: ${generatedAt}`;
        worksheet.getCell('A2').font = { size: 11 };

        if (periodLine) {
          worksheet.mergeCells('A3:F3');
          worksheet.getCell('A3').value = periodLine;
          worksheet.getCell('A3').font = { size: 11 };
        }

        const summaryRow = periodLine ? 4 : 3;
        worksheet.mergeCells(`A${summaryRow}:F${summaryRow}`);
        worksheet.getCell(`A${summaryRow}`).value = `Cortes: ${safeCortes.length} | Ingresos: ${formatCurrency(totalIngresos)}`;
        worksheet.getCell(`A${summaryRow}`).font = { size: 12, bold: true };

        const tableHeaderRowIndex = summaryRow + 2;
        const tableHeaderRow = worksheet.getRow(tableHeaderRowIndex);
        tableHeaderRow.values = ['ID', 'Fecha', 'Parquimetro', 'Ingresos', 'Tickets', 'Estado'];
        tableHeaderRow.font = { bold: true, size: 11, color: { argb: 'FF222222' } };
        tableHeaderRow.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFF8F8F8' },
        };
        tableHeaderRow.alignment = { vertical: 'middle', horizontal: 'left' };
        tableHeaderRow.border = {
          bottom: { style: 'thin', color: { argb: 'FFCFCFCF' } },
        };

        safeCortes.forEach((cut: any) => {
          const row = worksheet.addRow({
            id: Number(cut?.id ?? 0) || '-',
            fecha: formatDate(cut?.fechaCorte),
            parquimetro: cut?.alias ?? '-',
            ingresos: formatCurrency(Number(cut?.totalIngresos ?? 0)),
            tickets: Number(cut?.cantidad ?? 0),
            estado: String(cut?.estado ?? '-').toLowerCase(),
          });

          row.alignment = { vertical: 'middle', horizontal: 'left' };
          row.font = { size: 10, color: { argb: 'FF222222' } };
          row.border = {
            bottom: { style: 'thin', color: { argb: 'FFE5E5E5' } },
          };
        });

        worksheet.views = [{ state: 'frozen', ySplit: tableHeaderRowIndex }];

        return from(workbook.xlsx.writeBuffer());
      }),
      map((buffer: ArrayBuffer) => new Blob([
        buffer,
      ], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      }))
    );
  }

  getParquimetros(): Observable<Array<{ id: number; label: string; value: number }>> {
    return this.http.get<any[]>(`${this.API_BASE}reportes/v2/parquimetros`).pipe(
      map(items => items.map(p => ({
        id: Number(p.id ?? p.id_parquimetro ?? 0),
        label: p.alias ?? p.nombre ?? `PM-${p.id}`,
        value: Number(p.id ?? p.id_parquimetro ?? 0),
      }))),
      catchError(() => of([]))
    );
  }

  getZones(): Observable<Array<{ label: string; value: string }>> {
    return this.http.get<ApiZoneRaw[] | string[]>(`${this.API_BASE}reportes/v2/zonas`).pipe(
      map((zones) => (zones ?? [])
        .map((zone) => {
          if (typeof zone === 'string') {
            return { label: zone, value: zone };
          }

          const label = zone?.label ?? zone?.nombre ?? zone?.zona ?? zone?.zoneName ?? zone?.value;
          const value = zone?.value ?? zone?.label ?? zone?.nombre ?? zone?.zona ?? zone?.zoneName;

          if (!label || !value) {
            return null;
          }

          return { label, value };
        })
        .filter((zone): zone is { label: string; value: string } => zone !== null)
      ),
      catchError(() => of([]))
    );
  }
}
