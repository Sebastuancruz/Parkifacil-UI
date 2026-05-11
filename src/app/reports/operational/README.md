# Reporte Operativo - Documentación Completa

## 📋 Descripción del Módulo

El módulo **Operational Report** es un sistema completo de análisis y reporting para cortes operativos de parquímetros. Proporciona una interfaz intuitiva para visualizar, filtrar, analizar y exportar datos operativos de forma clara y profesional.

## ✨ Características Principales

### 1. **Filtros Avanzados** 🔍
- Filtrar por rango de fechas
- Buscar por zona específica
- Filtrar por estado de corte
- Filtro por parquímetro
- Opción para mostrar solo cortes con discrepancias
- Búsqueda en tiempo real

### 2. **Estadísticas Resumidas** 📊
- Total de cortes procesados
- Ingresos totales acumulados
- Promedio por corte
- Desglose por estado (abiertos, cerrados, anulados)
- Análisis por zona
- Tasas de discrepancia

### 3. **Tabla Detallada de Cortes** 📋
- Información completa por corte
- Rows expandibles para ver detalles
- Desglose de importes (monedas y billetes)
- Información del responsable
- Validaciones detectadas
- Ordenamiento y búsqueda
- Paginación inteligente

### 4. **Análisis de Discrepancias** ⚠️
- Identificación automática de anomalías
- Clasificación por severidad
- Análisis de causas
- Histograma de discrepancias
- Recomendaciones de resolución

### 5. **Gráficos de Tendencias** 📈
- Tendencias de ingresos en el tiempo
- Comparación de períodos
- Análisis por zona
- Gráficos de distribución
- Exportación de visualizaciones

### 6. **Exportación Múltiple** 💾
- Exportar a Excel con formato
- Descargar como PDF
- Generar CSV
- Incluir o excluir detalles
- Personalización de reportes

## 📁 Estructura del Proyecto

```
operational-report/
├── components/
│   ├── corte-detail/
│   │   ├── corte-detail.component.ts         (Tabla de detalles)
│   │   ├── corte-detail.component.html
│   │   └── corte-detail.component.scss
│   ├── discrepancies/
│   │   ├── discrepancies.component.ts        (Análisis de discrepancias)
│   │   ├── discrepancies.component.html
│   │   └── discrepancies.component.scss
│   ├── filter-operational/
│   │   ├── filter-operational.component.ts   (Filtros)
│   │   ├── filter-operational.component.html
│   │   └── filter-operational.component.scss
│   ├── summary-stats/
│   │   ├── summary-stats.component.ts        (Estadísticas)
│   │   ├── summary-stats.component.html
│   │   └── summary-stats.component.scss
│   └── trend-chart/
│       ├── trend-chart.component.ts          (Gráficos)
│       ├── trend-chart.component.html
│       └── trend-chart.component.scss
├── models/
│   └── operational-report.models.ts          (Modelos TypeScript)
├── operational-report.component.ts           (Componente principal)
├── operational-report.component.html
├── operational-report.component.scss
├── operational-report.module.ts              (Módulo)
└── INTEGRATION_GUIDE.md                      (Guía de integración)
```

## 🚀 Inicio Rápido

### 1. Importación del Módulo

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

### 2. Uso en Componente

```typescript
import { Component } from '@angular/core';

@Component({
  selector: 'app-reports',
  template: `<app-operational-report></app-operational-report>`
})
export class ReportsComponent { }
```

### 3. En Rutas

```typescript
const routes: Routes = [
  {
    path: 'reportes/operativos',
    component: OperationalReportComponent
  }
];
```

## 📊 Componentes Detallados

### FilterOperationalComponent
Proporciona interfaz de filtrado avanzado:
- Selector de rango de fechas
- Dropdown de zonas
- Selector de estado
- Campo de búsqueda de parquímetro
- Toggle para mostrar solo discrepancias

### CorteDetailComponent
Tabla expandible de cortes con:
- Información principal del corte
- Desglose de importes en fila expandida
- Historial de validaciones
- Información del responsable
- Estados visuales del corte

### SummaryStatsComponent
Panel de estadísticas con:
- Tarjetas KPI principales
- Gráficos circulares de distribución
- Métricas de rendimiento
- Indicadores de alerta

### DiscrepanciesComponent
Análisis detallado de anomalías:
- Tabla de discrepancias con severidad
- Filtros por tipo de anomalía
- Histograma de impacto
- Sugerencias de resolución

### TrendChartComponent
Visualización de tendencias:
- Gráfico de línea de ingresos
- Comparación de períodos
- Análisis por zona
- Exportación de datos

## 🔌 API Integration

### Endpoints Requeridos

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/reportes/operativos` | Obtener reporte completo |
| GET | `/api/reportes/operativos/{id}` | Obtener corte específico |
| GET | `/api/reportes/operativos/estadisticas` | Obtener estadísticas |
| GET | `/api/reportes/operativos/tendencias` | Obtener datos de tendencias |
| GET | `/api/reportes/operativos/discrepancias` | Obtener análisis de discrepancias |
| GET | `/api/reportes/operativos/exportar/excel` | Exportar a Excel |
| GET | `/api/reportes/operativos/exportar/pdf` | Descargar PDF |
| GET | `/api/reportes/operativos/exportar/csv` | Exportar a CSV |
| POST | `/api/reportes/operativos/{id}/validar` | Validar corte |
| GET | `/api/reportes/operativos/{id}/certificado` | Generar certificado |
| GET | `/api/reportes/operativos/comparar` | Comparar períodos |

### Formato de Respuesta

```json
{
  "cortes": [
    {
      "id": 1,
      "alias": "PAR-001",
      "zona": "Centro",
      "fechaCorte": "2025-01-15T10:30:00Z",
      "estado": "cerrado",
      "totalIngresos": 15000.50,
      "cantidad": 250,
      "horasAbierto": 8,
      "usuarioResponsable": "Juan Pérez",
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
        "porcentaje": 0.67,
        "descripcion": "Diferencia en billetes de 500"
      },
      "validacionesLocales": [
        {
          "codigo": "VAL-001",
          "mensaje": "Discrepancia detectada",
          "severidad": "warning"
        }
      ]
    }
  ],
  "estadisticas": {
    "totalCortes": 45,
    "cortesAbiertos": 5,
    "cortesCerrados": 40,
    "cortesAnulados": 0,
    "totalIngresos": 675000,
    "promedioPorCorte": 15000,
    "cortesConDiscrepancia": 3,
    "porcentajeDiscrepancia": 6.67
  }
}
```

## 🎨 Personalización de Estilos

### Colores Disponibles

```scss
$primary-color: #0099CC;      // Azul principal
$secondary-color: #F5A623;    // Naranja
$success-color: #4CAF50;      // Verde
$warning-color: #FF9800;      // Naranja claro
$danger-color: #F44336;       // Rojo
$background-light: #f5f5f5;   // Gris claro
$border-color: #e0e0e0;       // Gris bordes
$text-dark: #333;             // Texto oscuro
$text-muted: #666;            // Texto deshabilitado
```

### Sobrescribir Estilos

```scss
// En tu archivo de estilos global
:host ::ng-deep {
  .operational-report-container {
    --primary-color: #0099CC;
    --success-color: #4CAF50;
  }
}
```

## 📱 Responsive Design

El módulo es completamente responsive:

- **Desktop (≥1200px):** Layout completo con todos los detalles
- **Tablet (768px - 1199px):** Ajustes de espaciado y números de columnas
- **Mobile (<768px):** Modo comprimido, iconos sin texto en botones

## ⚡ Rendimiento

### Optimizaciones Incluidas

1. **Paginación Inteligente**
   - 10 registros por página por defecto
   - Carga perezosa de más resultados

2. **Virtualización de Tablas**
   - Renderizado eficiente para grandes volúmenes
   - Scroll virtual para mejor performance

3. **Caché de Datos**
   - Almacenamiento en memoria de resultados
   - Refrescado automático según intervalo

4. **Lazy Loading**
   - Carga diferida de componentes
   - Skeletons mientras se carga

### Tiempos de Carga Esperados

- Carga inicial: ~1-2 segundos
- Filtros: <500ms
- Exportación: 2-5 segundos (depende del volumen)

## 🔒 Seguridad

### Medidas Implementadas

- ✅ Sanitización de datos mostrados
- ✅ Prevención de inyección XSS
- ✅ Autenticación requerida para acceso
- ✅ Control de acceso por roles
- ✅ Auditoría de acciones de usuario
- ✅ Validación de entrada en filtros

## 📋 Ejemplos de Uso

### Ejemplo 1: Reporte Simple

```html
<app-operational-report></app-operational-report>
```

### Ejemplo 2: Con Filtros Iniciales

```typescript
@Component({
  selector: 'app-custom-report',
  template: `
    <app-operational-report 
      [initialFilters]="{ zona: 'Centro' }">
    </app-operational-report>
  `
})
export class CustomReportComponent { }
```

### Ejemplo 3: Acceso Programático

```typescript
export class ReportControllerComponent implements OnInit {
  @ViewChild(OperationalReportComponent) report!: OperationalReportComponent;
  
  exportarReporte() {
    this.report.exportReportData();
  }
  
  refrescarDatos() {
    this.report.refreshData();
  }
}
```

## 🐛 Troubleshooting

### Problema: Tabla vacía

**Posible causa:** El backend no devuelve datos
**Solución:** Verificar endpoint API y parámetros enviados

### Problema: Estilos no se aplican

**Posible causa:** PrimeNG no está importado correctamente
**Solución:** Importar `PrimeNGModule` en el módulo padre

### Problema: Gráficos no aparecen

**Posible causa:** ChartModule no está disponible
**Solución:** Asegurar que ChartModule esté importado

### Problema: Exportación lenta

**Posible causa:** Demasiados registros
**Solución:** Limitar rango a máximo 3 meses o 10000 registros

## 🧪 Testing

### Componentes Testeables

```typescript
// Test de filtros
it('should update report when filters change', () => {
  component.onFiltersChanged({ zona: 'Centro' });
  expect(component.filtros.zona).toBe('Centro');
});

// Test de exportación
it('should export data as excel', () => {
  spyOn(component, 'exportReportData');
  component.exportReportData();
  expect(component.exportReportData).toHaveBeenCalled();
});
```

## 📚 Dependencias

### Versiones Requeridas

```json
{
  "primeng": "^14.0.0",
  "@angular/core": "^14.0.0",
  "@angular/common": "^14.0.0",
  "chart.js": "^3.9.0"
}
```

## 🚀 Deploy

### Variables de Entorno

```typescript
// environment.ts
export const environment = {
  apiUrl: 'http://localhost:8080/api',
  reportPageSize: 10,
  reportCacheTime: 300000 // 5 minutos
};

// environment.prod.ts
export const environment = {
  apiUrl: 'https://api.parkifacil.com',
  reportPageSize: 25,
  reportCacheTime: 600000 // 10 minutos
};
```

## 📞 Soporte

Para problemas o sugerencias:
- Contactar al equipo de desarrollo
- Crear issue en el repositorio
- Revisar documentación en línea

## 📄 Licencia

Copyright © 2025 ASTI Consultoría. Todos los derechos reservados.

## 🔄 Historial de Cambios

### v1.0.0 (Enero 2025)
- Versión inicial
- Implementación de todos los componentes base
- Integración con API REST
- Exportación múltiple
- Gráficos y análisis

---

**Última Actualización:** Enero 2025  
**Mantener:** Equipo de Desarrollo ASTI
