# Reporte de seguimiento - CORS, Proxy y Budgets

Fecha: 2026-04-30
Proyecto: FRONT-PARKIFACIL2.0

## 1) Contexto del problema
Se detectaron errores en navegador por CORS al consumir endpoints desde la vista operational:
- /parquimetros/zonas
- /parquimetros

Error observado:
- Bloqueo por politica CORS en preflight (OPTIONS)
- HttpErrorResponse en interceptor de errores del frontend

Restriccion de trabajo:
- No modificar backend

## 2) Decision tomada
Se implemento solucion solo de frontend para entorno de desarrollo, usando proxy de Angular.
Adicionalmente, se dejo configuracion de API relativa para despliegue en dominios distintos (sin acoplar host fijo).

## 3) Cambios aplicados

### 3.1 Proxy para desarrollo local
Archivo creado:
- proxy.conf.json

Contenido:
- Ruta /api -> target http://localhost:8080
- changeOrigin: true
- secure: false

### 3.2 Environment de desarrollo
Archivo modificado:
- src/environments/environment.ts

Cambio:
- API_URL: "http://localhost:8080/" -> API_URL: "/api/"

Motivo:
- Evitar CORS en navegador durante ng serve, pasando por proxy local de Angular.

### 3.3 Angular serve con proxy
Archivo modificado:
- angular.json

Cambio:
- serve.configurations.development.proxyConfig = "proxy.conf.json"

### 3.4 Environment de produccion para multi-dominio
Archivo modificado:
- src/environments/environment.prod.ts

Cambio:
- API_URL: "https://www.parkifacil.com/api/api/v2/" -> API_URL: "/api/"

Motivo:
- Soportar despliegue en multiples dominios sin hardcodear host en frontend.
- Cada dominio debe enrutar /api en infraestructura (reverse proxy).

### 3.5 Budgets de build (opcion 1 solicitada)
Archivo modificado:
- angular.json

Cambios en production.budgets:
- initial.maximumWarning: 1mb -> 5mb
- initial.maximumError: 5mb -> 7mb
- anyComponentStyle.maximumWarning: 2kb -> 6kb
- anyComponentStyle.maximumError: 4kb -> 10kb

## 4) Validaciones ejecutadas

### 4.1 Build development
Resultado: OK

### 4.2 Build production
Resultado: OK (exit code 0)

Datos reportados por build production:
- Initial total: 4.58 MB
- main: 4.19 MB
- lazy chunks activos para:
  - cash-register-closing
  - ticket-sales-closure
  - sales-history
  - parking-meters-catalog
  - timezone
  - reset-password

Warnings restantes (no bloqueantes):
- summary-stats.component.scss: 9.09 kB (> 6 kB warning)
- trend-chart.component.scss: 7.14 kB (> 6 kB warning)

## 5) Consideraciones para despliegue
Para que API_URL = /api/ funcione en cada dominio, se requiere reverse proxy en infraestructura:
- Frontend: https://dominio-frontend
- Proxy: /api/* -> backend correspondiente

Ejemplo conceptual:
- https://dominio-frontend/api/parquimetros/zonas -> https://dominio-backend/parquimetros/zonas

## 6) Pendientes para retomar despues
1. Reducir peso de estilos en:
   - src/app/reports/operational/components/summary-stats/summary-stats.component.scss
   - src/app/reports/operational/components/trend-chart/trend-chart.component.scss
2. Evaluar optimizacion real de bundle inicial (sin solo ampliar budgets):
   - revisar cargas eager de modulos/pesados
   - imports dinamicos para librerias de exportacion

## 7) Estado final del tema
- CORS en desarrollo: resuelto via proxy Angular
- Compatibilidad multi-dominio: encaminada con API relativa (/api/)
- Build de produccion: exitoso
- Warnings de estilo: pendientes de optimizacion (no bloquean)
