# Reporte de Analisis Frontend - Version 3

Fecha: 2026-04-27
Proyecto: FRONT-PARKIFACIL2.0
Framework: Angular 17 + PrimeNG 17.2.0
Rama: gabriel
Actualizacion tecnica: 2026-04-27 (post-refactor criticos + compilacion exitosa)

## Objetivo de esta version
Esta version v3 consolida un diagnostico tecnico del frontend completo y un listado de problemas reales detectados en el codigo del proyecto, enfocado en arquitectura, UX administrativa, reportes, tipado y escalabilidad.

---

## 1) Diagnostico tecnico del proyecto

### 1.1 Estructura actual observada

El proyecto combina modulos legacy y componentes standalone:

- app.module.ts como modulo raiz tradicional.
- app-routing.module.ts con la mayor parte de rutas en carga eager.
- features por carpeta: auth, audit, catalog-users, system, ticket-sales, penalty-payment, reports.
- reports tiene mejor separacion interna (executive y operational).
- core/services contiene operational-report.service.ts con logica extensa.

### 1.2 Estado de arquitectura por zonas

Madurez alta:
- reports/executive: patron container/presentation, manejo de estado local y lifecycle mas limpio.

Madurez media:
- auth, layout, reports/operational.

Madurez baja:
- penalty-payment, system, ticket-sales, catalog-users, audit.

### 1.3 Patrones detectados

Patrones positivos existentes:
- Interceptor JWT implementado y registrado.
- Uso de RxJS en secciones de reportes.
- Separacion parcial por features.

Patrones problematicos:
- Mutacion repetitiva de headers en servicios.
- Acceso directo a sessionStorage en muchos puntos.
- Uso extendido de any en servicios/componentes legacy.
- Logica de negocio mezclada en templates.
- Servicio operacional con demasiadas responsabilidades.

### 1.4 Escalabilidad y mantenibilidad

Situacion actual:
- La base funciona, pero el costo de evolucion aumenta por duplicacion, acoplamiento a sessionStorage y bajo tipado.
- Los modulos de operacion diaria (multas, ventas, sistema) concentran deuda tecnica.
- La capa de reportes muestra intentos de arquitectura mas limpia, pero aun mezclada con legacy.

---

## 2) Reporte tabular de hallazgos y estado

### 2.1 Leyenda de semaforos

| Semaforo | Significado |
|---|---|
| VERDE | Corregido, validado o ya cubierto en el codigo actual |
| AMARILLO | Mitigado parcialmente o pendiente de cierre completo |
| ROJO | Pendiente, con impacto real en arquitectura, UX o escalabilidad |

### 2.2 Tabla maestra del reporte V3

| ID | Categoria | Hallazgo | Archivo(s) principal(es) | Impacto principal | Semaforo | Estado actual | Accion recomendada |
|---|---|---|---|---|---|---|---|
| A1 | Arquitectura | Servicio operativo monolitico con multiples responsabilidades | `src/app/core/services/operational-report.service.ts` | Baja testabilidad y alto riesgo de regresion | ROJO | Pendiente | Separar en servicios de datos, mapeo, estadisticas y exportacion |
| A2 | Arquitectura | Doble estrategia de autenticacion en requests | `src/app/auth/service/jwt-interceptor.service.ts`, `src/app/system/service/system.service.ts`, `src/app/ticket-sales/service/ticket-sales.service.ts`, `src/app/penalty-payment/service/penalty-payment.service.ts`, `src/app/catalog-users/service/catalogUsers.service.ts`, `src/app/timezone/timezone.service.ts` | Duplicacion y acoplamiento | VERDE | Corregido en 5 servicios criticos | Mantener `JwtInterceptorService` como unica fuente de Authorization |
| A3 | Arquitectura | Estado de sesion no centralizado, con `sessionStorage` disperso | `src/app/guards/login.guard.ts`, `src/app/layout/app.topbar.component.ts`, `src/app/layout/app.menu.component.ts`, `src/app/penalty-payment/components/penalty-payment/penalty-payment.component.ts`, `src/app/ticket-sales/components/ticket-sales/ticket-sales.component.ts` | Alta dependencia transversal | ROJO | Pendiente | Crear facade/session state y eliminar accesos directos |
| A4 | Arquitectura | Routing mayoritariamente eager | `src/app/app-routing.module.ts` | Bundle inicial grande | AMARILLO | Pendiente | Migrar features a `loadComponent` y `loadChildren` |
| A5 | Arquitectura | Codigo demo activo en modulo raiz | `src/app/app.module.ts` | Ruido tecnico y peso innecesario | AMARILLO | Pendiente | Retirar providers y dependencias demo no usadas |
| C1 | Codigo/Tipado | Uso excesivo de `any` | `src/app/system/service/system.service.ts`, `src/app/penalty-payment/components/penalty-payment/penalty-payment.component.ts`, `src/app/pdfReport/*.ts`, `src/app/reports/*` | Refactors fragiles y errores tardios | AMARILLO | Pendiente | Introducir interfaces DTO y modelos de dominio |
| C2 | Codigo/Tipado | Imports no usados | `src/app/penalty-payment/components/penalty-payment/penalty-payment.component.ts` | Ruido de mantenimiento | AMARILLO | Pendiente | Eliminar imports muertos y endurecer lint |
| C3 | Codigo/Tipado | Suscripciones sin estrategia uniforme de limpieza | Modulos legacy, especialmente `penalty-payment` | Riesgo de fugas de memoria | AMARILLO | Pendiente | Estandarizar con `takeUntilDestroyed` o patron equivalente |
| C4 | Codigo/Tipado | Logs de consola en produccion | `src/app/interceptors/api.interceptor.ts`, `src/app/layout/service/app.layout.service.ts`, `src/app/ticket-sales/components/ticket-sales/ticket-sales.component.ts`, `src/app/reports/executive/pages/executive-report-page/executive-report-page.component.ts` | Exposicion de informacion y ruido operativo | AMARILLO | Pendiente | Limpiar logs o encapsularlos por entorno |
| U1 | UX/UI | Tabla de multas con estilos inline repetidos | `src/app/penalty-payment/components/penalty-payment/penalty-payment.component.html` | Baja mantenibilidad visual | AMARILLO | Pendiente | Mover layout a SCSS y estandarizar columnas |
| U2 | UX/UI | Jerarquia visual y estados de tabla mejorables | `src/app/penalty-payment/components/penalty-payment/penalty-payment.component.html` | Mayor carga cognitiva operativa | AMARILLO | Pendiente | Definir badges, estados y layout de filtros |
| U3 | UX/UI | Breadcrumbs hardcodeados | Templates legacy, incluyendo `penalty-payment.component.html` | Inconsistencia entre pantallas | AMARILLO | Pendiente | Crear componente/modelo reutilizable de breadcrumb |
| U4 | UX/UI | Falta de mensajes de estado vacio consistentes | Tablas legacy | Ambiguedad para el usuario | AMARILLO | Pendiente | Implementar empty states y errores visuales uniformes |
| R1 | Reportes | Mezcla de responsabilidades en reporte operativo | `src/app/core/services/operational-report.service.ts` | Dificulta separar ejecutivo vs operativo | ROJO | Pendiente | Dividir por capa funcional |
| R2 | Reportes | Filtrado redundante backend + cliente | `src/app/core/services/operational-report.service.ts` | Riesgo de inconsistencias en cifras | AMARILLO | Pendiente | Definir una sola fuente de verdad para filtros |
| R3 | Reportes | Carga de detalle no optimizada | `src/app/core/services/operational-report.service.ts` | Ineficiencia con volumen alto | ROJO | Pendiente | Crear endpoint o consulta especifica para detalle |
| R4 | Reportes | Default del filtro operativo debe iniciar en mes actual | `src/app/reports/operational/components/filter-operational/filter-operational.component.ts` | Mejor experiencia operativa y menos clics | VERDE | Corregido y compilado | Mantener default inicio de mes a hoy |
| I1 | Infraestructura | Configuracion de environments con riesgo de divergencia | `src/environments/environment.ts`, `src/environments/environment.prod.ts` | Posibles errores de despliegue | VERDE | Validado: `environment.prod.ts` ya tiene `API_URL` | Mantener limpieza de configuracion y eliminar comentarios obsoletos |
| I2 | Infraestructura | Sistema de diseno no formalizado | `src/styles.scss` | Inconsistencia visual y lentitud de evolucion | AMARILLO | Pendiente | Definir tokens base de color, espaciado y tipografia |
| F1 | Front critico | Fecha en URL de pago de multa | `src/app/penalty-payment/service/penalty-payment.service.ts` | URLs invalidas por locale y formato | VERDE | Corregido a formato ISO `yyyy-MM-dd` | Mantener serializacion controlada |
| F2 | Front critico | Endpoint subsidio faltante | `src/app/penalty-payment/service/penalty-payment.service.ts` | Error funcional silencioso | AMARILLO | Mitigado en frontend con fallback | Implementar endpoint backend y retirar fallback |

### 2.3 Resumen ejecutivo por semaforo

| Semaforo | Conteo | Situacion |
|---|---|---|
| VERDE | 5 | Corregido o validado en codigo y build |
| AMARILLO | 11 | Riesgo parcialmente mitigado o pendiente de refactor |
| ROJO | 4 | Pendiente con impacto estructural alto |

### 2.4 Priorizacion recomendada

| Prioridad | Tema | Semaforo | Motivo de prioridad | Siguiente paso |
|---|---|---|---|---|
| P1 | Estado de sesion centralizado | ROJO | Afecta multiples features y seguridad funcional | Crear facade/session service |
| P1 | Servicio operativo monolitico | ROJO | Bloquea evolucion sana de reportes | Separar responsabilidades |
| P1 | Carga de detalle no optimizada | ROJO | Riesgo de rendimiento con crecimiento de datos | Endpoint o consulta dedicada |
| P2 | Endpoint subsidio-multa | AMARILLO | Flujo incompleto de descuentos/subsidios | Cierre backend |
| P2 | Tipado estricto en modulos legacy | AMARILLO | Reduce defectos y acelera refactors | Reemplazar `any` |
| P2 | Lazy loading de rutas legacy | AMARILLO | Mejora percepcion y tiempo de carga | Migrar rutas de features |
| P3 | Consistencia UX tablas/filtros | AMARILLO | Impacta productividad diaria | Estandar visual reusable |

---

## 3) Plan de Acción de Corrección

### 3.1 Arquitectura objetivo por capas y features

La arquitectura objetivo organiza el proyecto en cuatro capas horizontales ortogonales a los features verticales:

```
┌──────────────────────────────────────────────────────────────────────┐
│  CAPA DE PRESENTACION (componentes puros, sin logica de negocio)     │
│  auth/ · audit/ · catalog-users/ · system/ · ticket-sales/           │
│  penalty-payment/ · reports/executive/ · reports/operational/        │
├──────────────────────────────────────────────────────────────────────┤
│  CAPA DE ESTADO (facades/servicios de dominio)                       │
│  auth/service/session.facade.ts  ← nuevo (centraliza sessionStorage) │
│  reports/core/services/operational-report.service.ts  ← ya existe   │
│  reports/core/services/executive-report.service.ts    ← ya existe   │
├──────────────────────────────────────────────────────────────────────┤
│  CAPA DE DATOS (HTTP, mapeo, caché)                                  │
│  reports/core/services/report-data-adapter.service.ts ← ya existe   │
│  core/services/operational-report.service.ts  ← DEPRECAR (legacy)   │
├──────────────────────────────────────────────────────────────────────┤
│  INFRAESTRUCTURA (interceptors, guards, environments)                │
│  interceptors/api.interceptor.ts · guards/login.guard.ts             │
│  auth/service/jwt-interceptor.service.ts                             │
└──────────────────────────────────────────────────────────────────────┘
```

**Referencia de madurez objetivo por feature:**

| Feature | Estado actual | Objetivo |
|---|---|---|
| `reports/executive` | Patron container/presentation, inject() | Mantener como referencia |
| `reports/operational` | Dos servicios paralelos, mezcla de capas | Consolidar en un solo servicio, separar PDF |
| `auth` | sessionStorage disperso, constructor DI | SessionFacade centralizado, inject() |
| `ticket-sales` | Suscripciones sin cleanup, sessionStorage directo | takeUntilDestroyed, leer via SessionFacade |
| `penalty-payment` | any masivo, estilos inline, sessionStorage directo | Interfaces DTO, SCSS, SessionFacade |
| `system` | any en servicio y componentes, constructor DI | Interfaces, inject() |
| `audit` | sessionStorage.getItem("token") directo | Leer token via JwtInterceptor (no acceso directo) |

---

### 3.2 Estrategia de refactor sin romper operación

Principios de trabajo para este proyecto en producción activa:

1. **Regla de oro: cada commit debe compilar y la app debe funcionar.** Nunca dejar un feature roto entre sesiones.
2. **Cambios aditivos primero.** Crear el artefacto nuevo al lado del viejo; migrar consumidores; eliminar el viejo en un commit separado.
3. **Un hallazgo por sesión de trabajo.** Completar un hallazgo de la tabla (ROJO → VERDE) antes de iniciar el siguiente.
4. **Validar con build tras cada bloque.** `npm run build` debe pasar limpio antes de commit.
5. **El servicio legacy `core/services/operational-report.service.ts` no se modifica**, solo se depreca y se redirigen sus consumidores al nuevo.

---

### 3.3 Plan por fases

#### Fase 1 — Quick Wins (1-2 sesiones, sin riesgo de regresión)

Objetivo: reducir deuda superficial que acumula ruido y dificulta leer el código.

| # | Tarea | Archivo(s) | Hallazgo | Esfuerzo |
|---|---|---|---|---|
| QW-1 | Migrar `AuthService` y `UserService` a `inject()`, eliminar `httpOptions` manual | `auth/service/user.service.ts` | A2 | Bajo |
| QW-2 | Eliminar `console.error` en `OperationalReportService` legacy (envolver en no-op o eliminar) | `core/services/operational-report.service.ts` | C4 | Bajo |
| QW-3 | Tipar `payloadBase`, `fetchSinglePage` y `fetchAllPages` en servicio legacy (eliminar los 4 `any`) | `core/services/operational-report.service.ts` | C1 | Bajo |
| QW-4 | Tipar `docDefinition` en PDF legacy (usar tipo `TDocumentDefinitions` de pdfmake) | `core/services/operational-report.service.ts`, `pdfReport/penalty-report.ts` | C1 | Bajo |
| QW-5 | Tipar campos de chart en `summary-stats.component.ts` (reemplazar 3 `any` con interfaz `ChartData`) | `reports/operational/components/summary-stats/summary-stats.component.ts` | C1 | Bajo |
| QW-6 | Tipar `citizen-payment.component.ts`: reemplazar 4 campos horario `any` con `string` | `system/components/citizen-payment/citizen-payment.component.ts` | C1 | Bajo |

#### Fase 2 — Consolidación de sesión (1 sesión, riesgo medio)

Objetivo: eliminar 11 accesos directos a `sessionStorage` creando una única fachada.

**Paso 1** — Crear `src/app/auth/service/session.facade.ts`:
```typescript
// Estructura objetivo:
@Injectable({ providedIn: 'root' })
export class SessionFacade {
  private readonly token$ = new BehaviorSubject<string>(sessionStorage.getItem('token') ?? '');
  readonly rol$ = new BehaviorSubject<string>(sessionStorage.getItem('rol') ?? '');
  readonly nombre$ = new BehaviorSubject<string>(sessionStorage.getItem('nombre') ?? '');
  readonly id$ = new BehaviorSubject<string>(sessionStorage.getItem('id') ?? '');
  // Getters síncronos para compatibilidad transitoria
  get token(): string  { return this.token$.value; }
  get rol(): string    { return this.rol$.value; }
  get nombre(): string { return this.nombre$.value; }
  get id(): string     { return this.id$.value; }
  // Setter llamado únicamente por AuthService.login()
  setSession(data: { token: string; nombre: string; rol: string; id: string }): void { ... }
  clearSession(): void { ... }
}
```

**Paso 2** — Migrar consumidores (en orden de menor a mayor complejidad):

| Archivo | Línea(s) | Cambio requerido |
|---|---|---|
| `guards/login.guard.ts` | 8 | `sessionStorage.getItem("token")` → `inject(SessionFacade).token` |
| `layout/app.topbar.component.ts` | 25 | `sessionStorage.getItem('nombre')` → `inject(SessionFacade).nombre` |
| `layout/app.menu.component.ts` | 23 | `sessionStorage.getItem("rol")` → `inject(SessionFacade).rol` |
| `audit/service/audit.service.ts` | 20 | Eliminar: el token ya lo inyecta `JwtInterceptorService` |
| `auth/reset-password/reset-password.component.ts` | 58 | `sessionStorage.getItem("id")` → `inject(SessionFacade).id` |
| `ticket-sales/components/ticket-sales/ticket-sales.component.ts` | 91, 171 | `sessionStorage.getItem(...)` → facade |
| `ticket-sales/components/ticket-users/ticket-users.component.ts` | 141 | idem |
| `catalog-users/service/catalogUsers.service.ts` | 49 | idem |
| `penalty-payment/components/penalty-payment/penalty-payment.component.ts` | 137, 454, 480 | idem |

#### Fase 3 — Suscripciones seguras (1 sesión, riesgo bajo)

Objetivo: prevenir fugas de memoria estandarizando el ciclo de vida de las suscripciones.

Patrón a aplicar en todos los componentes que tienen suscripciones en `ngOnInit`:

```typescript
// ANTES
ngOnInit(): void {
  this.myService.getData().subscribe({ next: d => this.data = d });
}

// DESPUES
private readonly destroyRef = inject(DestroyRef);

ngOnInit(): void {
  this.myService.getData()
    .pipe(takeUntilDestroyed(this.destroyRef))
    .subscribe({ next: d => this.data = d });
}
```

Archivos prioritarios:

| Componente | Suscripciones activas sin cleanup |
|---|---|
| `ticket-sales/components/cash-register-closing/cash-register-closing.component.ts` | 9 |
| `ticket-sales/components/ticket-sales/ticket-sales.component.ts` | 3 |
| `catalog-users/components/agent-users/agent-users.component.ts` | 2 |
| `reports/executive/pages/executive-report-page/executive-report-page.component.ts` | 1 |

#### Fase 4 — Deprecar servicio operativo legacy (1-2 sesiones, riesgo medio)

Objetivo: eliminar `src/app/core/services/operational-report.service.ts` redirigiendo sus consumidores al servicio nuevo en `reports/core/services/`.

**Situación actual:** Coexisten dos servicios `OperationalReportService`:
- `src/app/core/services/operational-report.service.ts` — **LEGACY**: combina fetch HTTP + paginación + estadísticas + generación de PDF en ~250 líneas, usa `any` en 4 puntos, usa `constructor(private http)`, incluye pdfMake directamente.
- `src/app/reports/core/services/operational-report.service.ts` — **NUEVO**: separación de responsabilidades, `inject()`, tipado estricto, sin PDF.

**Pasos:**
1. Mover la lógica de exportación PDF del servicio legacy a `reports/core/services/report-export.service.ts` (nuevo archivo, ~60 líneas).
2. Verificar qué componentes importan el servicio legacy (probablemente `reports/operational/pages/`).
3. Redirigir esos componentes al servicio nuevo + `ReportExportService`.
4. Eliminar `src/app/core/services/operational-report.service.ts`.

#### Fase 5 — Lazy loading de rutas (1 sesión, bajo riesgo funcional)

Objetivo: reducir el bundle inicial eliminando los ~30 imports estáticos en `app-routing.module.ts`.

**Situación actual:** `app-routing.module.ts` tiene 31 imports estáticos en la cabecera; todas las rutas se cargan en el bundle inicial.

**Estrategia:** Agrupar por feature con `loadComponent`:
```typescript
// ANTES
{ path: 'cobro-multas', component: PenaltyPaymentComponent }

// DESPUES
{ path: 'cobro-multas', loadComponent: () =>
    import('./penalty-payment/components/penalty-payment/penalty-payment.component')
    .then(m => m.PenaltyPaymentComponent) }
```

Orden sugerido (menor a mayor complejidad):
1. `timezone`, `reset-password` (componentes simples, standalone ya verificados)
2. `audit/*` (5 rutas, bajo acoplamiento)
3. `system/*` (6 rutas)
4. `ticket-sales/*` (4 rutas, mayor complejidad)
5. `penalty-payment` (última, mayor acoplamiento con servicios)

---

### 3.4 Backlog priorizado

| ID | Fase | Tarea | Impacto | Riesgo | Complejidad | Prioridad |
|---|---|---|---|---|---|---|
| BK-01 | F1 | Migrar `AuthService`/`UserService` a `inject()` | Medio | Bajo | Bajo | P1 |
| BK-02 | F1 | Eliminar `any` en servicio operativo legacy (4 puntos) | Medio | Bajo | Bajo | P1 |
| BK-03 | F1 | Tipar `docDefinition` PDF con `TDocumentDefinitions` | Bajo | Bajo | Bajo | P2 |
| BK-04 | F1 | Tipar `estadoChartData/zonaChartData/discrepanciaChartData` en summary-stats | Bajo | Bajo | Bajo | P2 |
| BK-05 | F1 | Tipar campos horario `any` en `citizen-payment.component.ts` | Bajo | Bajo | Bajo | P3 |
| BK-06 | F2 | Crear `SessionFacade` con BehaviorSubjects | Alto | Medio | Medio | P1 |
| BK-07 | F2 | Migrar 9 archivos consumidores de `sessionStorage` a `SessionFacade` | Alto | Medio | Medio | P1 |
| BK-08 | F2 | Eliminar `sessionStorage.getItem("token")` en `audit.service.ts` (interceptor ya lo cubre) | Alto | Bajo | Bajo | P1 |
| BK-09 | F3 | Aplicar `takeUntilDestroyed` en `cash-register-closing` (9 suscripciones) | Medio | Bajo | Bajo | P1 |
| BK-10 | F3 | Aplicar `takeUntilDestroyed` en `ticket-sales.component`, `agent-users.component` | Medio | Bajo | Bajo | P2 |
| BK-11 | F4 | Extraer PDF export de servicio legacy a `report-export.service.ts` | Alto | Medio | Medio | P1 |
| BK-12 | F4 | Redirigir consumidores del servicio legacy al servicio nuevo | Alto | Medio | Alto | P1 |
| BK-13 | F4 | Eliminar `src/app/core/services/operational-report.service.ts` | Alto | Bajo | Bajo | P1 |
| BK-14 | F5 | Convertir rutas `timezone` y `reset-password` a `loadComponent` | Medio | Bajo | Bajo | P2 |
| BK-15 | F5 | Convertir rutas `audit/*` a `loadComponent` | Medio | Bajo | Medio | P2 |
| BK-16 | F5 | Convertir rutas `system/*` a `loadComponent` | Medio | Medio | Medio | P3 |
| BK-17 | F5 | Convertir rutas `ticket-sales/*` y `penalty-payment` a `loadComponent` | Medio | Medio | Alto | P3 |

**Totales por prioridad:**

| Prioridad | Items | Estimación |
|---|---|---|
| P1 | 8 | 3-4 sesiones de trabajo |
| P2 | 6 | 2-3 sesiones de trabajo |
| P3 | 3 | 1-2 sesiones de trabajo |

---

### 3.5 Ejemplos de refactor guiado

#### Ejemplo A — Eliminar `any` en el servicio legacy (BK-02)

```typescript
// ANTES — core/services/operational-report.service.ts
const payloadBase: any = { startDate: ..., endDate: ... };
private fetchSinglePage(payload: any): Observable<OperationalV2Cut[]> { ... }
private fetchAllPages(payloadBase: any): Observable<OperationalV2Cut[]> { ... }
const docDefinition: any = { ... };

// DESPUES — tipado explícito
interface OperationalPayload {
  startDate: string;
  endDate: string;
  includeOpenCuts: boolean;
  includeCancelledCuts: boolean;
  size: number;
  timezone: string;
  page?: number;
  meterIds?: number[];
}

const payloadBase: OperationalPayload = { startDate: ..., endDate: ... };
private fetchSinglePage(payload: OperationalPayload): Observable<OperationalV2Cut[]> { ... }
private fetchAllPages(payloadBase: OperationalPayload): Observable<OperationalV2Cut[]> { ... }
// Para pdfmake: import { TDocumentDefinitions } from 'pdfmake/interfaces';
const docDefinition: TDocumentDefinitions = { ... };
```

#### Ejemplo B — `SessionFacade` (BK-06 → BK-07)

```typescript
// ANTES — login.guard.ts
export const loginGuard: CanActivateFn = () => {
  if (sessionStorage.getItem("token")) {
    return true;
  }
  return inject(Router).createUrlTree(['']);
};

// DESPUES — login.guard.ts
export const loginGuard: CanActivateFn = () => {
  const session = inject(SessionFacade);
  if (session.token) {
    return true;
  }
  return inject(Router).createUrlTree(['']);
};
```

#### Ejemplo C — `takeUntilDestroyed` (BK-09)

```typescript
// ANTES — cash-register-closing.component.ts
ngOnInit(): void {
  this.salesService.getCortes(month, year).subscribe({
    next: data => this.products = data,
    error: err => console.error(err)
  });
}

// DESPUES
private readonly destroyRef = inject(DestroyRef);

ngOnInit(): void {
  this.salesService.getCortes(month, year)
    .pipe(takeUntilDestroyed(this.destroyRef))
    .subscribe({
      next: data => this.products = data,
      error: () => { /* manejo de error */ }
    });
}
```

#### Ejemplo D — Lazy loading de ruta (BK-14)

```typescript
// ANTES — app-routing.module.ts
import { TimezoneComponent } from './timezone/timezone/timezone.component';
// ...en RouterModule.forRoot:
{ path: 'timezone', component: TimezoneComponent }

// DESPUES — app-routing.module.ts (sin import estático)
{
  path: 'timezone',
  loadComponent: () =>
    import('./timezone/timezone/timezone.component')
    .then(m => m.TimezoneComponent)
}
```

---

## 4) Conclusiones de esta entrega

- El sistema es funcional y ya soporta operacion real, pero su arquitectura esta en una etapa de transicion entre legacy y una aproximacion mas limpia.
- La base para una evolucion profesional ya existe en reportes/executive; debe convertirse en referencia transversal para el resto de features.
- La prioridad inmediata debe enfocarse en deuda tecnica que impacta estabilidad y mantenibilidad (autenticacion, estado de sesion, tipado y modularizacion de reportes).

---

## 5) Estado de entrega del reporte V3

Actualizado: 2026-04-29

Esta version V3 esta completa. Incluye:
- Diagnostico tecnico por capas y features (seccion 1)
- Tabla maestra de hallazgos con semaforos (seccion 2)
- Plan de accion de correccion con arquitectura objetivo, estrategia, fases, backlog priorizado y ejemplos de refactor (seccion 3)
- Conclusiones (seccion 4)

**Siguiente paso recomendado:** ejecutar los items P1 del backlog en orden: BK-01 → BK-02 → BK-06 → BK-07 → BK-08 → BK-09 → BK-11 → BK-12 → BK-13.
