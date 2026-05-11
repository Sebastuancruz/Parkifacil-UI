# Guía de Integración - Reporte Operativo

## Descripción General

El módulo de **Reporte Operativo** es un sistema completo para el análisis, monitoreo y reporting de cortes operativos de parquímetros. Incluye:

- 📊 Estadísticas resumidas
- 📋 Tablas detalladas con expansión
- 🔍 Análisis de discrepancias
- 📈 Gráficos de tendencias
- 🔧 Filtros avanzados
- 📥 Exportación a múltiples formatos

## Estructura de Archivos

```
src/app/reports/operational/
├── components/
│   ├── corte-detail/
│   │   ├── corte-detail.component.ts
│   │   ├── corte-detail.component.html
│   │   └── corte-detail.component.scss
│   ├── discrepancies/
│   │   ├── discrepancies.component.ts
│   │   ├── discrepancies.component.html
│   │   └── discrepancies.component.scss
│   ├── filter-operational/
│   │   ├── filter-operational.component.ts
│   │   ├── filter-operational.component.html
│   │   └── filter-operational.component.scss
│   ├── summary-stats/
│   │   ├── summary-stats.component.ts
│   │   ├── summary-stats.component.html
│   │   └── summary-stats.component.scss
│   └── trend-chart/
│       ├── trend-chart.component.ts
│       ├── trend-chart.component.html
│       └── trend-chart.component.scss
├── models/
│   └── operational-report.models.ts
├── operational-report.component.ts
├── operational-report.component.html
├── operational-report.component.scss
└── operational-report.module.ts

src/app/core/
├── models/
│   └── (incluir modelos de operational-report.models.ts)
└── services/
    └── operational-report.service.ts
```

## Configuración de Módulo

Importar en tu módulo principal:

```typescript
import { OperationalReportModule } from './reports/operational/operational-report.module';

@NgModule({
  imports: [
    // ... otros módulos
    OperationalReportModule
  ]
})
export class AppModule { }
```

## Uso Básico

### 1. Componente Principal

```typescript
import { Component } from '@angular/core';
import { OperationalReportComponent } from './reports/operational/operational-report.component';

@Component({
  selector: 'app-root',
  template: `<app-operational-report></app-operational-report>`
})
export class AppComponent { }
```

### 2. En Rutas

```typescript
const routes: Routes = [
  {
    path: 'reportes',
    children: [
      {
        path: 'operativos',
        component: OperationalReportComponent
      }
    ]
  }
];
```

## Componentes Individuales

### FilterOperationalComponent

Filtros avanzados para la consulta:

```html
<app-filter-operational 
  (filtersChanged)="onFiltersChanged($event)"
  [initialFilters]="filtros">
</app-filter-operational>
```

**Propiedades:**
- `@Input() initialFilters: FiltrosReporte` - Filtros iniciales
- `@Output() filtersChanged: EventEmitter<FiltrosReporte>` - Evento de cambio

### CorteDetailComponent

Tabla detallada de cortes con expansión:

```html
<app-corte-detail 
  [cortes]="cortes">
</app-corte-detail>
```

**Propiedades:**
- `@Input() cortes: CorteOperativo[]` - Lista de cortes

### SummaryStatsComponent

Estadísticas resumidas:

```html
<app-summary-stats 
  [estadisticas]="estadisticas"
  [cortes]="cortes">
</app-summary-stats>
```

**Propiedades:**
- `@Input() estadisticas: ResumenEstadistico`
- `@Input() cortes: CorteOperativo[]`

### DiscrepanciesComponent

Análisis de discrepancias:

```html
<app-discrepancies 
  [cortes]="cortes">
</app-discrepancies>
```

**Propiedades:**
- `@Input() cortes: CorteOperativo[]`

### TrendChartComponent

Gráficos de tendencias:

```html
<app-trend-chart 
  [cortes]="cortes"
  [filtros]="filtros">
</app-trend-chart>
```

**Propiedades:**
- `@Input() cortes: CorteOperativo[]`
- `@Input() filtros: FiltrosReporte`

## Servicio - OperationalReportService

### Métodos Principales

```typescript
// Obtener reporte completo
getOperationalReport(filtros?: FiltrosReporte): Observable<OperationalReportResponse>

// Obtener estadísticas
getEstadisticas(filtros?: FiltrosReporte): Observable<ResumenEstadistico>

// Obtener tendencias
getTrendData(filtros?: FiltrosReporte): Observable<any>

// Obtener discrepancias
getDiscrepancies(filtros?: FiltrosReporte): Observable<any>

// Exportar a Excel
exportReport(cortes: CorteOperativo[], filtros?: FiltrosReporte): Observable<Blob>

// Descargar PDF
downloadPDF(cortes: CorteOperativo[], filtros?: FiltrosReporte): Observable<Blob>

// Exportar a CSV
exportCSV(cortes: CorteOperativo[], filtros?: FiltrosReporte): Observable<Blob>

// Validar discrepancias
validateDiscrepancies(corteId: number): Observable<any>

// Generar certificado
generateCertificate(corteId: number): Observable<Blob>

// Comparar períodos
comparePeriods(fechaInicio1: Date, fechaFin1: Date, fechaInicio2: Date, fechaFin2: Date): Observable<any>
```

## Modelos de Datos

### CorteOperativo

```typescript
interface CorteOperativo {
  id: number;
  alias: string;
  zona?: string;
  fechaCorte: Date;
  estado: 'abierto' | 'cerrado' | 'anulado';
  totalIngresos: number;
  cantidad: number;
  horasAbierto?: number;
  usuarioResponsable?: string;
  importes?: Importe[];
  discrepancia?: {
    cantidad: number;
    porcentaje: number;
  };
  validacionesLocales?: ValidacionLocal[];
}
```

### FiltrosReporte

```typescript
interface FiltrosReporte {
  fechaInicio?: Date;
  fechaFin?: Date;
  zona?: string;
  estado?: string;
  parquimetro?: string;
  conDiscrepancias?: boolean;
  pageNumber?: number;
  pageSize?: number;
}
```

## Integración con Backend

### Endpoints Requeridos

```
GET    /api/reportes/operativos
GET    /api/reportes/operativos/{id}
GET    /api/reportes/operativos/estadisticas
GET    /api/reportes/operativos/tendencias
GET    /api/reportes/operativos/discrepancias
GET    /api/reportes/operativos/exportar/excel
GET    /api/reportes/operativos/exportar/pdf
GET    /api/reportes/operativos/exportar/csv
POST   /api/reportes/operativos/{id}/validar
GET    /api/reportes/operativos/{id}/certificado
GET    /api/reportes/operativos/comparar
```

### Estructura de Respuesta

```json
{
  "cortes": [
    {
      "id": 1,
      "alias": "PAR-001",
      "zona": "Centro",
      "fechaCorte": "2025-01-15T10:30:00",
      "estado": "cerrado",
      "totalIngresos": 15000,
      "cantidad": 250,
      "horasAbierto": 8,
      "importes": [
        {
          "denominacion": "$500",
          "cantidad": 30,
          "monto": 500,
          "total": 15000
        }
      ],
      "discrepancia": {
        "cantidad": 100,
        "porcentaje": 0.5
      }
    }
  ],
  "estadisticas": {
    "totalCortes": 45,
    "cortesAbiertos": 5,
    "cortesCerrados": 40,
    "totalIngresos": 675000,
    "cortesConDiscrepancia": 3
  }
}
```

## Estilos y Temas

### Colores Principales

- **Primario:** `#0099CC`
- **Secundario:** `#F5A623`
- **Éxito:** `#4CAF50`
- **Advertencia:** `#FF9800`
- **Error:** `#F44336`

### Personalización

Sobrescribir variables SCSS:

```scss
// En tu archivo de estilos global
$primary-color: #0099CC;
$success-color: #4CAF50;
$warning-color: #FF9800;
$danger-color: #F44336;
```

## Funcionalidades Avanzadas

### 1. Exportación

```typescript
// Exportar a Excel
this.reportService.exportReport(this.cortes).subscribe(blob => {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'reporte.xlsx';
  link.click();
});

// Descargar PDF
this.reportService.downloadPDF(this.cortes).subscribe(blob => {
  // Mismo proceso
});
```

### 2. Validación Automática

```typescript
// Validar discrepancias de un corte
this.reportService.validateDiscrepancies(corteId).subscribe(resultado => {
  console.log('Validación completada:', resultado);
});
```

### 3. Comparación de Períodos

```typescript
this.reportService.comparePeriods(
  new Date('2025-01-01'),
  new Date('2025-01-31'),
  new Date('2024-12-01'),
  new Date('2024-12-31')
).subscribe(comparacion => {
  console.log('Comparación:', comparacion);
});
```

## Responsividad

El módulo es totalmente responsivo:

- **Desktop:** Layout completo con todos los detalles
- **Tablet:** Ajustes de espaciado y tamaño de fuente
- **Mobile:** Modo comprimido con navegación optimizada

## Requisitos PrimeNG

Versión mínima recomendada: **14.0.0 o superior**

Módulos necesarios:
- CardModule
- TableModule
- ButtonModule
- CalendarModule
- DropdownModule
- ChartModule
- DialogModule
- TagModule

## Rendimiento

- ✅ Paginación automática (10 registros por página)
- ✅ Tablas virtualizadas para grandes volúmenes
- ✅ Caché de datos en navegación
- ✅ Lazy loading de componentes

## Validaciones

El módulo incluye validaciones automáticas:

- Rango de fechas válido
- Campos requeridos en filtros
- Consistencia de datos
- Detección de anomalías

## Seguridad

- ✅ Sanitización de datos mostrados
- ✅ Prevención de XSS
- ✅ Autenticación requerida para acceso
- ✅ Auditoría de cambios

## Troubleshooting

### Problema: Los gráficos no aparecen
**Solución:** Asegurar que `ChartModule` esté importado en el módulo

### Problema: Errores de filtro
**Solución:** Verificar que las fechas estén en formato ISO

### Problema: Exportación lenta
**Solución:** Limitar el rango de fechas a máximo 3 meses

## Ejemplos de Uso

### Ejemplo 1: Reporte Simple

```typescript
@Component({
  selector: 'app-simple-report',
  template: `<app-operational-report></app-operational-report>`
})
export class SimpleReportComponent { }
```

### Ejemplo 2: Con Filtros Predefinidos

```typescript
@Component({
  selector: 'app-filtered-report',
  template: `
    <app-operational-report 
      [initialFilters]="filtros">
    </app-operational-report>
  `
})
export class FilteredReportComponent {
  filtros = {
    zona: 'Centro',
    estado: 'cerrado'
  };
}
```

### Ejemplo 3: Programático

```typescript
export class CustomReportComponent implements OnInit {
  cortes: CorteOperativo[] = [];
  
  constructor(private service: OperationalReportService) { }
  
  ngOnInit() {
    this.service.getOperationalReport().subscribe(data => {
      this.cortes = data.cortes;
    });
  }
  
  exportarDatos() {
    this.service.exportReport(this.cortes).subscribe(blob => {
      // Manejar descarga
    });
  }
}
```

## Próximas Mejoras

- [ ] Gráficos interactivos avanzados
- [ ] Generación de reportes programados
- [ ] Integración con BI tools
- [ ] Dashboard personalizable
- [ ] Alertas automáticas de discrepancias

## Soporte

Para reportar problemas o sugerir mejoras, contactar al equipo de desarrollo.

---

**Última Actualización:** Enero 2025  
**Versión:** 1.0.0
