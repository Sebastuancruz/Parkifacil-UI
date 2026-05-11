import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';

import {
  Corte,
  Importe,
  ReportFilters,
  ExecutiveReportData,
  DiaReporte,
  OperationalReportData,
  CorteOperativo,
} from '../models';

/**
 * Servicio ReportDataAdapterService
 * 
 * Transforma datos brutos de las APIs de parquímetros (Corte[], Importe[])
 * en DTOs estructurados para reportes ejecutivo y operativo.
 * 
 * Responsabilidades:
 * - Mapear respuestas API a modelos internos
 * - Filtrar datos según criterios
 * - Agrupar y agregar datos para reportes
 * - Validar integridad de datos
 */
@Injectable({
  providedIn: 'root'
})
export class ReportDataAdapterService {

  constructor() { }

  /**
   * Transforma Corte[] a formato ExecutiveReportData
   * Calcula KPIs agregados para vista de dirección
   */
  transformToExecutiveReport(
    cortes: Corte[],
    importesByCorte: Map<number, Importe[]>,
    filters: ReportFilters
  ): ExecutiveReportData {

    // 1. Filtrar cortes cerrados únicamente para totales
    const cortesCerrados = cortes.filter(c => c.estado === 'cerrado');

    // 2. Calcular KPIs
    const totalIngresos = cortesCerrados.reduce((sum, c) => sum + (c.totalIngresos || 0), 0);
    const totalTickets = cortesCerrados.reduce((sum, c) => sum + (c.cantidad || 0), 0);
    const metrosActivos = new Set(
      cortesCerrados
        .filter(c => c.totalIngresos > 0) // Solo con movimiento
        .map(c => c.idParquimetro)
    ).size;

    const ingresoPromedioPorMetro = metrosActivos > 0 
      ? totalIngresos / metrosActivos 
      : 0;

    // 3. Agrupar por fecha para desglose diario
    const desglosePorFecha = this.agruparPorFecha(cortesCerrados);
    const desgloseDiario = this.generarDesgloseDiario(desglosePorFecha);

    // 4. Identificar mejores metros
    const mejoresMetros = this.identificarMejoresMetros(cortesCerrados, 5);

    // 5. Generar alertas ejecutivas
    const alertasCriticas = this.generarAlertasEjecutivas(
      totalIngresos,
      totalTickets,
      cortesCerrados,
      desgloseDiario
    );

    // 6. Calcular variación respecto a período anterior
    const variacionPorcentaje = this.calcularVariacionPeriodo(
      cortesCerrados,
      filters
    );

    const mejoraComparadoAlMes = variacionPorcentaje >= 0 ? 'positiva' : 'negativa';

    return {
      summary: {
        totalIngresos,
        totalTickets,
        metrosActivos,
        ingresoPromedioPorMetro: Math.round(ingresoPromedioPorMetro * 100) / 100,
        variacionPorcentaje: Math.round(variacionPorcentaje * 100) / 100,
        mejoraComparadoAlMes,
      },
      desgloseDiario,
      mejoresMetros,
      alertasCriticas,
      _meta: {
        generadoEn: new Date(),
        generadoPor: 'system',
        version: '1.0.0',
        id: this.generarUUID(),
        nombre: `Reporte Ejecutivo ${new Date().toISOString().split('T')[0]}`,
        filtrosAplicados: {
          fechaInicio: filters.fechaInicio,
          fechaFin: filters.fechaFin,
          diasIncluidosCount: this.calcularDiasEntre(filters.fechaInicio, filters.fechaFin),
          parquimetroCount: filters.parquimetroIds?.length || 0,
        },
        tiempoGeneracion: 0,
        estado: 'completado',
        estadisticas: {
          filasTotales: cortes.length,
          registrosProcesados: cortesCerrados.length,
          registrosExcluidos: cortes.length - cortesCerrados.length,
          tiempoPromedioPorRegistro: 0,
        },
        puede_exportar_pdf: true,
      },
    };
  }

  /**
   * Transforma Corte[] a formato OperationalReportData
   * Detalla incidencias y alertas para operaciones
   */
  transformToOperationalReport(
    cortes: Corte[],
    importesByCorte: Map<number, Importe[]>,
    filters: ReportFilters
  ): OperationalReportData {

    // 1. Crear registros operativos detallados
    const detalles = cortes.map(corte => this.crearCorteOperativo(
      corte,
      importesByCorte.get(corte.id) || []
    ));

    // 2. Generar alertas de validación
    const alertasValidacion = this.generarAlertasValidacion(detalles);

    // 3. Detectar incidencias
    const incidencias = this.detectarIncidencias(detalles);

    // 4. Calcular estadísticas
    const estadisticasValidacion = this.calcularEstadisticasValidacion(
      detalles,
      alertasValidacion
    );

    return {
      summary: {
        totalCortes: cortes.length,
        cortesAbiertos: cortes.filter(c => c.estado === 'abierto').length,
        cortesCerrados: cortes.filter(c => c.estado === 'cerrado').length,
        totalIngresos: cortes.reduce((sum, c) => sum + (c.totalIngresos || 0), 0),
        totalTickets: cortes.reduce((sum, c) => sum + (c.cantidad || 0), 0),
        rangoFechas: {
          inicio: filters.fechaInicio,
          fin: filters.fechaFin,
        },
      },
      detalles,
      alertasValidacion,
      estadisticasValidacion,
      incidencias,
      _meta: {
        generadoEn: new Date(),
        generadoPor: 'system',
        version: '1.0.0',
        id: this.generarUUID(),
        nombre: `Reporte Operativo ${new Date().toISOString().split('T')[0]}`,
        filtrosAplicados: {
          fechaInicio: filters.fechaInicio,
          fechaFin: filters.fechaFin,
          diasIncluidosCount: this.calcularDiasEntre(filters.fechaInicio, filters.fechaFin),
          parquimetroCount: filters.parquimetroIds?.length || 0,
        },
        tiempoGeneracion: 0,
        estado: 'completado',
        estadisticas: {
          filasTotales: cortes.length,
          registrosProcesados: cortes.length,
          registrosExcluidos: 0,
          tiempoPromedioPorRegistro: 0,
        },
        puede_exportar_pdf: true,
      },
    };
  }

  // ============ MÉTODOS PRIVADOS AUXILIARES ============

  private agruparPorFecha(cortes: Corte[]): Map<string, Corte[]> {
    const agrupado = new Map<string, Corte[]>();
    
    cortes.forEach(corte => {
      const fecha = new Date(corte.fechaCorte).toISOString().split('T')[0];
      if (!agrupado.has(fecha)) {
        agrupado.set(fecha, []);
      }
      agrupado.get(fecha)!.push(corte);
    });

    return agrupado;
  }

  private generarDesgloseDiario(
    desglosePorFecha: Map<string, Corte[]>
  ): DiaReporte[] {
    const dias: DiaReporte[] = [];

    const fechas = Array.from(desglosePorFecha.keys()).sort();

    fechas.forEach((fecha, indice) => {
      const cortes = desglosePorFecha.get(fecha) || [];
      const ingresos = cortes.reduce((sum, c) => sum + (c.totalIngresos || 0), 0);
      const tickets = cortes.reduce((sum, c) => sum + (c.cantidad || 0), 0);
      const metrosUtilizados = new Set(cortes.map(c => c.idParquimetro)).size;
      const ingresoPromedioPorMetro = metrosUtilizados > 0 ? ingresos / metrosUtilizados : 0;

      // Variación respecto al día anterior
      let variacionDiaria = 0;
      if (indice > 0) {
        const diaAnterior = dias[indice - 1];
        if (diaAnterior.ingresos > 0) {
          variacionDiaria = ((ingresos - diaAnterior.ingresos) / diaAnterior.ingresos) * 100;
        }
      }

      dias.push({
        fecha: new Date(fecha),
        ingresos: Math.round(ingresos * 100) / 100,
        tickets,
        metrosUtilizados,
        ingresoPromedioPorMetro: Math.round(ingresoPromedioPorMetro * 100) / 100,
        variacionDiaria: Math.round(variacionDiaria * 100) / 100,
      });
    });

    return dias;
  }

  private identificarMejoresMetros(
    cortes: Corte[],
    cantidad: number
  ): any[] {
    const porMetro = new Map<number, { alias: string; ingresos: number; tickets: number }>();

    cortes.forEach(corte => {
      const id = corte.idParquimetro;
      if (!porMetro.has(id)) {
        porMetro.set(id, { alias: corte.alias, ingresos: 0, tickets: 0 });
      }
      const metro = porMetro.get(id)!;
      metro.ingresos += corte.totalIngresos || 0;
      metro.tickets += corte.cantidad || 0;
    });

    return Array.from(porMetro.entries())
      .map(([id, data], indice) => ({
        idParquimetro: id,
        ...data,
        posicion: indice + 1,
      }))
      .sort((a, b) => b.ingresos - a.ingresos)
      .slice(0, cantidad);
  }

  private generarAlertasEjecutivas(
    totalIngresos: number,
    totalTickets: number,
    cortes: Corte[],
    desgloseDiario: DiaReporte[]
  ): any[] {
    const alertas: any[] = [];

    // Alerta: Caída significativa en ingresos
    if (desgloseDiario.length > 1) {
      const ultimoDia = desgloseDiario[desgloseDiario.length - 1];
      const promedio = desgloseDiario.slice(0, -1).reduce((sum, d) => sum + d.ingresos, 0) / (desgloseDiario.length - 1);

      if (ultimoDia.ingresos < promedio * 0.8) { // Caída > 20%
        alertas.push({
          tipo: 'caida_ingresos',
          severidad: 'advertencia',
          mensaje: `Caída de ingresos del ${Math.round(((promedio - ultimoDia.ingresos) / promedio) * 100)}% respecto al promedio`,
          percentaje: Math.round(((promedio - ultimoDia.ingresos) / promedio) * 100),
        });
      }
    }

    return alertas;
  }

  private calcularVariacionPeriodo(
    cortes: Corte[],
    filters: ReportFilters
  ): number {
    // SIMPLIFICADO: Por ahora retorna 0
    // En producción: comparar con período anterior usando API
    return 0;
  }

  private crearCorteOperativo(
    corte: Corte,
    importes: Importe[]
  ): CorteOperativo {
    const sumaImportes = importes.reduce((sum, i) => sum + i.total, 0);
    const discrepancia = Math.abs(corte.totalIngresos - sumaImportes);

    return {
      id: corte.id,
      idParquimetro: corte.idParquimetro,
      alias: corte.alias,
      zona: corte.zona,
      fechaCorte: corte.fechaCorte,
      fechaCierre: corte.fechaCierre,
      estado: corte.estado,
      totalIngresos: corte.totalIngresos,
      cantidad: corte.cantidad,
      usuarioResponsable: corte.usuarioResponsable,
      importes,
      validacionesLocales: [],
      discrepancia: discrepancia > 0 ? {
        esperado: corte.totalIngresos,
        actual: sumaImportes,
        diferencia: discrepancia,
        porcentaje: (discrepancia / corte.totalIngresos) * 100,
      } : undefined,
      horasAbierto: corte.estado === 'abierto' 
        ? Math.floor((Date.now() - new Date(corte.fechaCorte).getTime()) / (1000 * 60 * 60))
        : undefined,
    };
  }

  private generarAlertasValidacion(detalles: CorteOperativo[]): any[] {
    const alertas: any[] = [];

    detalles.forEach(corte => {
      // Alerta: Corte abierto > 24 horas
      if (corte.horasAbierto && corte.horasAbierto > 24) {
        alertas.push({
          tipo: 'corte_abierto_24h',
          severidad: 'critica',
          idCorte: corte.id,
          metroAlias: corte.alias,
          mensaje: `Corte abierto hace ${corte.horasAbierto} horas`,
        });
      }

      // Alerta: Sin desglose de importes
      if (corte.importes.length === 0 && corte.estado === 'cerrado') {
        alertas.push({
          tipo: 'sin_importes',
          severidad: 'critica',
          idCorte: corte.id,
          metroAlias: corte.alias,
          mensaje: 'Corte cerrado sin desglose de importes',
        });
      }

      // Alerta: Discrepancia entre total y desglose
      if (corte.discrepancia && corte.discrepancia.porcentaje > 0.5) {
        alertas.push({
          tipo: 'discrepancia_total',
          severidad: 'critica',
          idCorte: corte.id,
          metroAlias: corte.alias,
          mensaje: `Discrepancia: ${corte.discrepancia.diferencia} (${corte.discrepancia.porcentaje.toFixed(2)}%)`,
        });
      }
    });

    return alertas;
  }

  private detectarIncidencias(detalles: CorteOperativo[]): any {
    return {
      cortesAbiertos24h: detalles.filter(c => c.horasAbierto && c.horasAbierto > 24).length,
      sinImportes: detalles.filter(c => c.importes.length === 0 && c.estado === 'cerrado').length,
      conDiscrepancia: detalles.filter(c => c.discrepancia && c.discrepancia.porcentaje > 0.5).length,
      sinMovimiento48h: 0, // Requiere datos históricos
      actividad_fuera_horario: 0, // Requiere información de horarios
    };
  }

  private calcularEstadisticasValidacion(
    detalles: CorteOperativo[],
    alertas: any[]
  ): any {
    const cortesConAlertas = new Set(alertas.map(a => a.idCorte)).size;
    const cortesValidos = detalles.length - cortesConAlertas;

    return {
      totalAlertasCriticas: alertas.filter(a => a.severidad === 'critica').length,
      totalAdvertencias: alertas.filter(a => a.severidad === 'advertencia').length,
      totalInfo: alertas.filter(a => a.severidad === 'informacion').length,
      tasaValidacion: detalles.length > 0 
        ? Math.round((cortesValidos / detalles.length) * 100)
        : 100,
    };
  }

  private calcularDiasEntre(fecha1: Date, fecha2: Date): number {
    const tiempo = Math.abs(fecha2.getTime() - fecha1.getTime());
    return Math.ceil(tiempo / (1000 * 60 * 60 * 24));
  }

  private generarUUID(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }
}
