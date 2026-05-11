# Reporte de Análisis Frontend — Versión 2

**Fecha:** 2026-04-27  
**Proyecto:** FRONT-PARKIFACIL2.0  
**Framework:** Angular 17 · PrimeNG 17.2.0 · TypeScript  
**Rama:** gabriel  

---

## Resumen ejecutivo

Se realizó un análisis integral del código fuente del frontend cubriendo seguridad, arquitectura, gestión de estado, rendimiento y calidad de código TypeScript. Se identificaron **3 hallazgos críticos**, **5 urgentes** y **7 de mejora**. La versión 1 del reporte documentó 2 hallazgos urgentes; esta versión amplía el alcance con análisis de todos los servicios, el sistema de interceptores, el enrutamiento y el estado de sesión.

---

## Hallazgos críticos

### C1 — Credenciales expuestas en consola (login)

**Archivo:** `src/app/auth/components/login/login.component.ts` líneas 64-65  
**Problema:** En el flujo de login exitoso se imprime el contenido completo del formulario (usuario + contraseña en texto plano) y el objeto `userData` que contiene el token JWT.

```typescript
// PROBLEMA: expone credenciales y token en producción
console.log(this.loginForm.value)   // { email: "...", password: "..." }
console.log(userData);              // { token: "eyJhbGci...", rol: "...", ... }
```

**Riesgo:** Cualquier persona con acceso a las DevTools del navegador (o a logs capturados) obtiene credenciales y JWT de sesión. OWASP A09 (Security Logging and Monitoring Failures).  
**Corrección:** Eliminar ambos `console.log`. Si se necesita depuración, usar `isDevMode()` de Angular para condicionar el log.

---

### C2 — Doble inyección del token JWT: interceptor ignorado en servicios

**Archivos afectados:**
- `src/app/auth/service/jwt-interceptor.service.ts` — interceptor correcto, registrado en `app.module.ts`
- `src/app/penalty-payment/service/penalty-payment.service.ts`
- `src/app/ticket-sales/service/ticket-sales.service.ts`
- `src/app/catalog-users/service/catalogUsers.service.ts`
- `src/app/system/service/system.service.ts`
- `src/app/timezone/timezone.service.ts`

**Problema:** El proyecto tiene un `JwtInterceptorService` correcto que añade el header `Authorization` automáticamente a cada petición HTTP. Sin embargo, **los 5 servicios de negocio ignoran este interceptor** y mutan manualmente `this.httpOptions.headers` antes de cada llamada:

```typescript
// ANTIPATRÓN repetido en 5 servicios (aprox. 30 métodos en total)
public getToken(){
    return sessionStorage.getItem("token");   // acceso directo a sessionStorage
}

getMultasTotal(month: number, year: number){
    this.httpOptions.headers = this.httpOptions.headers.set('Authorization', `Bearer ${this.getToken()}`);
    return this.http.get<any>(..., this.httpOptions);
}
```

**Consecuencias:**
- El token se añade **dos veces** en cada request (interceptor + mutación manual).
- `this.httpOptions` es un objeto compartido en la instancia del servicio: su mutación no es segura en escenarios de peticiones concurrentes.
- Cada servicio acopla la lectura de `sessionStorage` al acceso de red, violando separación de responsabilidades.
- El `AuthService` ya expone un `BehaviorSubject` con el token actual; ningún servicio lo usa.

**Corrección:** Eliminar los métodos `getToken()` y las líneas `this.httpOptions.headers = ...` de todos los servicios. El `JwtInterceptorService` ya hace ese trabajo correctamente.

---

### C3 — Endpoint `ventas/subsidio-multa` no existe en el backend

**Archivo:** `src/app/auth/shared/models/apiURL.ts` línea 53  
**Archivo que lo usa:** `src/app/penalty-payment/service/penalty-payment.service.ts` → `getParametrosDescuentoSubsidio()`  
**Llamado desde:** `PenaltyPaymentComponent.ngOnInit()` — se ejecuta en cada carga del módulo de cobro de multas.

**Problema:** El enum `API_URLS` define `GET_PARAMETROS_DESCUENTO_SUBSIDIO = 'ventas/subsidio-multa'` pero este endpoint no existe en el backend. La llamada falla con un HTTP 404 en producción; el componente no maneja el error y `descuentosOptions` queda vacío silenciosamente.

**Riesgo:** Los operadores no pueden aplicar descuentos/subsidios. El error en producción no es visible para el usuario pero degrada la funcionalidad.  
**Corrección:** 
1. Crear el endpoint en el backend, o  
2. Remover la llamada y el enum entry hasta que el backend lo implemente, mostrando un mensaje claro al usuario si los descuentos no están disponibles.

---

## Hallazgos urgentes

### U1 — Serialización de `Date` en URL de pago de multa

**Archivo:** `src/app/penalty-payment/service/penalty-payment.service.ts` línea 30

```typescript
// PROBLEMA: Date.toString() es locale-dependent y puede contener espacios
return this.http.put<any>(
    environment.API_URL + API_URLS.PUT_PAGAR_MULTA + id + "/" + folio + "/" + paymentDate + "/" + "MUNICIPIO" + "/" + descuento,
    {}, this.httpOptions
);
```

`paymentDate.toString()` produce algo como `"Mon Apr 27 2026 10:30:00 GMT-0600 (Central Standard Time)"`. Esto:
- Rompe la URL (espacios, paréntesis, caracteres especiales no codificados).
- Es dependiente del locale del sistema operativo del cliente.
- Hace que los pagos fallen de forma intermitente según el navegador/OS.

**Corrección:** Formatear la fecha antes de enviarla:
```typescript
const formattedDate = paymentDate.toISOString().split('T')[0]; // "2026-04-27"
```
O mejor aún, mover la fecha al body del request en lugar de la URL.

---

### U2 — `console.log` de depuración en código de producción

**Instancias identificadas:**

| Archivo | Línea | Contenido |
|---|---|---|
| `interceptors/api.interceptor.ts` | 12 | `'**INGRESANDO AL INTERCEPTOR**'` en **cada request** |
| `layout/service/app.layout.service.ts` | 75, 98, 107 | `"Aqui"` (debug residual) |
| `ticket-sales/components/ticket-sales/ticket-sales.component.ts` | 91, 147, 180, 192 | Datos de usuario e ID interno |
| `penalty-payment/penalty-payment.component.ts` | múltiples | Datos de imágenes y filtros |
| `auth/service/user.service.ts` | 66-78 | Detalles de errores HTTP con payloads |

El log en el interceptor (`api.interceptor.ts`) se dispara en **cada llamada HTTP**, impactando el rendimiento de la consola y potencialmente exponiendo información de tráfico.

**Corrección:** Eliminar logs de depuración o condicionarlos con `!environment.production`.

---

### U3 — `sessionStorage` accedido directamente en 8+ archivos

**Problema:** La sesión del usuario (`token`, `nombre`, `rol`, `id`) se lee directamente con `sessionStorage.getItem()` en guards, services y components. No existe una capa de abstracción.

**Archivos afectados (muestra):**
- `guards/login.guard.ts` — lee `"token"` directamente
- `penalty-payment.component.ts` — lee `'rol'`, `'nombre'`
- `ticket-sales.component.ts` — lee `'id'`, `'nombre'`
- `system-users.component.ts` — lee `"id"`
- `layout/app.topbar.component.ts` — lee `'nombre'`
- `layout/app.menu.component.ts` — lee `"rol"`

**Problema adicional:** El `AuthService` ya mantiene un `BehaviorSubject<String>` con el token y expone `userToken`, `userData` y `userLoginOn`. Ningún componente externo los consume; en cambio, todos acceden directamente a `sessionStorage`.

**Corrección:** Centralizar el acceso en `AuthService`:
```typescript
// En AuthService (ya existe, solo falta exponer los demás campos)
get userRol(): string { return sessionStorage.getItem('rol') ?? ''; }
get userName(): string { return sessionStorage.getItem('nombre') ?? ''; }
get userId(): string { return sessionStorage.getItem('id') ?? ''; }
```
Luego inyectar `AuthService` en los componentes que necesiten estos datos.

---

### U4 — Observables sin cancelar en componentes de negocio

**Problema:** Los componentes de negocio (`PenaltyPaymentComponent`, `TicketSalesComponent`, `SystemUsersComponent`, etc.) hacen `.subscribe()` sin guardar la referencia ni usar el patrón `takeUntil`. Si el usuario navega a otra ruta antes de que la petición resuelva, la suscripción queda activa.

```typescript
// PROBLEMA: sin cancelación
getAgentes(){
    this.paymentService.getAgentesMulta().subscribe((data)=>{
        this.agentes = data;  
    })
}
```

**Corrección:** Usar `takeUntilDestroyed` de Angular 16+ (disponible en esta versión):
```typescript
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

private destroyRef = inject(DestroyRef);

getAgentes(){
    this.paymentService.getAgentesMulta()
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe((data) => { this.agentes = data; });
}
```

---

### U5 — `router.events` sin cancelar en `AppLayoutComponent`

**Archivo:** `src/app/layout/app.layout.component.ts` líneas 53-56  
**Problema identificado en v1 (persiste):**
```typescript
// En constructor — la suscripción NO tiene referencia para cancelar
this.router.events.pipe(filter(event => event instanceof NavigationEnd))
    .subscribe(() => {
        this.hideMenu();
        this.hideProfileMenu();
    });
```
`AppLayoutComponent` implementa `OnDestroy` pero solo cancela `overlayMenuOpenSubscription`. La suscripción a `router.events` nunca se cancela.

**Corrección:**
```typescript
private routerSubscription: Subscription;

constructor(...){
    this.routerSubscription = this.router.events
        .pipe(filter(event => event instanceof NavigationEnd))
        .subscribe(() => { this.hideMenu(); this.hideProfileMenu(); });
}

ngOnDestroy() {
    this.overlayMenuOpenSubscription.unsubscribe();
    this.routerSubscription.unsubscribe(); // agregar esta línea
}
```

---

## Sugerencias de mejora

### M1 — Lazy loading ausente en la mayoría de rutas

**Archivo:** `src/app/app-routing.module.ts`

Solo el módulo `reports` usa `loadChildren`. Los otros 23 componentes se cargan de forma eager en el bundle principal. Con Angular 17 y componentes standalone, el lazy loading por ruta es trivial:

```typescript
// ANTES (eager - todos en el bundle inicial)
{ path: 'cobro-multas', component: PenaltyPaymentComponent }

// DESPUÉS (lazy - se carga solo al navegar a esa ruta)
{ path: 'cobro-multas', loadComponent: () =>
    import('./penalty-payment/components/penalty-payment/penalty-payment.component')
    .then(m => m.PenaltyPaymentComponent) }
```

**Impacto estimado:** Reducción del bundle inicial entre 40% y 60%.

---

### M2 — `ApiInterceptor` registrado pero con log espurio y no conectado al loader

**Archivo:** `src/app/interceptors/api.interceptor.ts`

`ApiInterceptor` gestiona `NgxUiLoaderService` correctamente pero tiene el `console.log` del hallazgo U2. Además, `app.module.ts` NO lo registra (solo registra `JwtInterceptorService` y `ErrorInterceptorService`). Definir si debe usarse o eliminarse.

---

### M3 — Uso masivo de `any` como tipo

Se contaron más de 30 usos de `: any` o `any[]` en servicios, componentes y utilidades PDF. Esto elimina los beneficios de TypeScript.

**Archivos con mayor incidencia:** `penalty-payment.component.ts`, `pdfReport/*.ts`, `system.service.ts`, `reports/*.ts`.

**Corrección:** Definir interfaces para las entidades del dominio:
```typescript
export interface Multa {
    id: number;
    folio_multa: string;
    fechaCandado: string;
    horaCandado: string;
    monto: number;
    pagada: boolean;
    status: 'PENDIENTE' | 'PAGADA' | 'CONDONADA';
    agente: { id: number; nombre: string; };
    marca: string;
    color: string;
    multa: string;
}
```

---

### M4 — Imports no usados en `penalty-payment.component.ts`

**Archivo:** `src/app/penalty-payment/components/penalty-payment/penalty-payment.component.ts` líneas 21-22

```typescript
import { NodeWithI18n } from '@angular/compiler';        // nunca usado
import { dA } from '@fullcalendar/core/internal-common'; // nunca usado
```

Estos imports incrementan el bundle y generan advertencias del compilador. Eliminarlos.

---

### M5 — Variables de entorno de producción no configuradas en `environment.prod.ts`

**Archivo:** `src/environments/environment.ts`

Las URLs de producción están comentadas en el archivo de desarrollo en lugar de estar activas en `environment.prod.ts`:

```typescript
// environment.ts (desarrollo) — tiene URLs de producción comentadas
// API_URL:"https://www.parkifacil.com/api/api/v2/"
// API_URL:"https://cuitlahuac.parkifacil.com/api/api/v2/"
```

**Corrección:** `environment.prod.ts` debe tener `production: true` y la URL de producción correcta. El build con `ng build --configuration production` tomará ese archivo automáticamente.

---

### M6 — Módulo `demo/` incluido en producción

**Archivo:** `src/app/app.module.ts` líneas 8-14

Los servicios `ProductService`, `CountryService`, `CustomerService`, `EventService`, `IconService`, `NodeService` y `PhotoService` del módulo `demo/` están registrados en `providers` del módulo raíz. Son código de demostración de la plantilla Sakai-NG que no tiene uso productivo.

**Corrección:** Eliminar las importaciones y registros de estos servicios del módulo raíz. Si algún componente de demostración se usa como referencia, moverlo a un módulo separado no importado en producción.

---

### M7 — Validación de formulario de login incompleta

**Archivo:** `src/app/auth/components/login/login.component.ts`

El campo email solo tiene `Validators.required`, no `Validators.email`. No se muestran mensajes de error por campo. El botón de "Recuperar contraseña" en el template no tiene `routerLink` ni handler (hallazgo ya presente en v1, persiste).

---

## Tabla resumen de prioridades

| ID | Categoría | Severidad | Esfuerzo estimado | Estado en v1 |
|---|---|---|---|---|
| C1 | Seguridad — logs de credenciales | 🔴 Crítico | Bajo (eliminar 2 líneas) | Documentado |
| C2 | Arquitectura — doble JWT | 🔴 Crítico | Medio (refactorizar 5 servicios) | Nuevo |
| C3 | Funcionalidad — endpoint faltante | 🔴 Crítico | Medio (backend o fallback) | Nuevo |
| U1 | Seguridad/Estabilidad — Date en URL | 🟠 Urgente | Bajo (formatear fecha) | Nuevo |
| U2 | Calidad — console.log en producción | 🟠 Urgente | Bajo (eliminar/condicionar) | Documentado (parcial) |
| U3 | Arquitectura — sessionStorage disperso | 🟠 Urgente | Medio (centralizar en AuthService) | Nuevo |
| U4 | Estabilidad — observables sin cancelar | 🟠 Urgente | Medio (takeUntilDestroyed) | Nuevo |
| U5 | Estabilidad — router.events sin cancelar | 🟠 Urgente | Bajo (agregar unsubscribe) | Documentado |
| M1 | Rendimiento — sin lazy loading | 🟡 Mejora | Alto (convertir 23 rutas) | Documentado |
| M2 | Arquitectura — ApiInterceptor desconectado | 🟡 Mejora | Bajo | Nuevo |
| M3 | Calidad — uso excesivo de `any` | 🟡 Mejora | Alto (definir interfaces) | Nuevo |
| M4 | Calidad — imports no usados | 🟡 Mejora | Bajo (eliminar 2 líneas) | Nuevo |
| M5 | DevOps — environment.prod.ts vacío | 🟡 Mejora | Bajo (mover URLs) | Nuevo |
| M6 | Rendimiento — módulo demo en producción | 🟡 Mejora | Bajo (eliminar providers) | Nuevo |
| M7 | UX — validación de formulario login | 🟡 Mejora | Bajo | Documentado |

---

## Plan de implementación sugerido

### Semana 1 — Seguridad y estabilidad crítica
1. **C1:** Eliminar `console.log(this.loginForm.value)` y `console.log(userData)` en `login.component.ts`.
2. **U1:** Formatear `paymentDate` con `toISOString().split('T')[0]` antes de incluirlo en la URL.
3. **U2:** Eliminar todos los `console.log` de depuración (interceptor, layout service, ticket-sales, penalty-payment).
4. **U5:** Agregar cancelación de `router.events` en `AppLayoutComponent.ngOnDestroy()`.

### Semana 2 — Arquitectura de servicios
5. **C2:** Eliminar métodos `getToken()` y mutaciones de `httpOptions` de los 5 servicios. El `JwtInterceptorService` ya cubre esta responsabilidad.
6. **U3:** Exponer getters de sesión en `AuthService` (`userRol`, `userName`, `userId`) y reemplazar todos los `sessionStorage.getItem()` directos en components/guards.
7. **C3:** Decidir con el equipo de backend si `ventas/subsidio-multa` se implementa. Mientras, añadir manejo de error en `getParametrosDescuentoSubsidio()` para que el componente no quede en estado inconsistente.

### Semana 3 — Calidad de código y rendimiento
8. **U4:** Aplicar `takeUntilDestroyed` a los subscribes de los componentes de negocio.
9. **M4:** Eliminar imports no usados en `penalty-payment.component.ts`.
10. **M5:** Mover la URL de producción correcta a `environment.prod.ts`.
11. **M6:** Eliminar servicios de demo del módulo raíz.

### Semana 4 — Rendimiento y tipos
12. **M1:** Convertir las rutas principales a lazy loading con `loadComponent`.
13. **M3:** Definir interfaces `Multa`, `Agente`, `Venta` para eliminar los `any[]` principales.
14. **M7:** Agregar `Validators.email` y mensajes de error al formulario de login.

---

## Cambios respecto a la versión 1

| Hallazgo | Estado |
|---|---|
| Logging de credenciales en login | ✅ Persiste — ampliado con análisis de alcance (C1) |
| Suscripción router.events sin limpiar | ✅ Persiste — confirmado sigue sin corregirse (U5) |
| Evitar estilos inline en login | Sin cambios |
| Validación de email en formulario | Sin cambios (M7) |
| Usar ngSubmit en vez de click | Sin cambios |
| Lazy loading en rutas | Sin cambios (M1) |
| Logs en interceptor HTTP | ✅ Ampliado — identificados 8 archivos más (U2) |
| Link recuperar contraseña sin acción | Sin cambios (M7) |
| Capa de tokens de diseño | Fuera del alcance de esta versión |
| **NUEVO** Doble JWT / httpOptions mutables | C2 — Nuevo hallazgo crítico |
| **NUEVO** Endpoint subsidio-multa faltante | C3 — Nuevo hallazgo crítico |
| **NUEVO** Date en URL de pago | U1 — Nuevo hallazgo urgente |
| **NUEVO** sessionStorage disperso | U3 — Nuevo hallazgo urgente |
| **NUEVO** Observables sin cancelar | U4 — Nuevo hallazgo urgente |
| **NUEVO** Imports no usados | M4 — Nuevo |
| **NUEVO** environment.prod.ts vacío | M5 — Nuevo |
| **NUEVO** Módulo demo en producción | M6 — Nuevo |
| **NUEVO** Uso excesivo de `any` | M3 — Nuevo |
