# Reporte de analisis frontend (codigo y diseno)

Fecha: 2026-02-11
Proyecto: FRONT-PARKIFACIL2.0

## Resumen
Se revisaron practicas de codigo frontend y diseno. Se identificaron 2 hallazgos urgentes y 7 sugerencias de mejora.

## Hallazgos urgentes
1) Logging de credenciales y datos sensibles
- Ubicacion: src/app/auth/components/login/login.component.ts
- Problema: se imprime el contenido del formulario y datos de usuario en consola.
- Riesgo: exposicion de datos sensibles en entornos productivos.
- Sugerencia: eliminar logs o enmascarar datos y usar logging controlado por entorno.

2) Suscripcion a eventos de router sin limpiar
- Ubicacion: src/app/layout/app.layout.component.ts
- Problema: la suscripcion a router.events no se libera en ngOnDestroy.
- Riesgo: fugas de memoria y listeners duplicados.
- Sugerencia: guardar la suscripcion y cancelarla o usar takeUntil.

## Sugerencias de mejora
1) Evitar estilos inline en login
- Ubicacion: src/app/auth/components/login/login.component.html
- Sugerencia: mover estilos a SCSS y usar variables para mantener consistencia.

2) Validacion de email en formulario
- Ubicacion: src/app/auth/components/login/login.component.ts
- Sugerencia: agregar Validators.email y mensajes de error por campo.

3) Usar ngSubmit en vez de click
- Ubicacion: src/app/auth/components/login/login.component.html
- Sugerencia: usar (ngSubmit) y eliminar el handler en el boton.

4) Lazy loading en rutas
- Ubicacion: src/app/app-routing.module.ts
- Sugerencia: dividir features en modulos y cargar con loadChildren.

5) Logs en interceptor HTTP
- Ubicacion: src/app/interceptors/api.interceptor.ts
- Sugerencia: eliminar console.log o condicionarlo a entorno dev.

6) Link de recuperar contrasena sin accion
- Ubicacion: src/app/auth/components/login/login.component.html
- Sugerencia: agregar routerLink a reset o handler dedicado.

7) Capa de tokens de diseno
- Ubicacion: src/styles.scss
- Sugerencia: definir variables base (tipografia, espaciado, radios, colores) antes de importar librerias.

8) Deuda tecnica: contrato de fechas inconsistente Back/Front
- Ubicacion: src/app/reports/core/services/operational-report.service.ts
- Problema: algunos endpoints serializan fechas en epoch seconds y otros en ISO/string, lo que obliga parseos especiales por modulo.
- Riesgo: errores silenciosos de rango y conversion (ejemplo: fechas interpretadas en 1970).
- Sugerencia: estandarizar serializacion en backend (recomendado ISO-8601) y centralizar parser de fechas en frontend.

9) Deuda tecnica: endpoint PDF operativo sin contrato canonico
- Ubicacion: src/app/reports/operational/operational-report.component.ts
- Problema: el frontend llamaba una ruta legacy de PDF no disponible en backend (`/reportes/operativo/pdf`), causando fallos de descarga y mensajes tipo CORS.
- Riesgo: ruptura funcional de exportacion PDF cuando cambian rutas/versiones del API.
- Sugerencia: definir endpoint oficial versionado para PDF (por ejemplo `/reportes/v2/operativo/pdf`) o consolidar exportacion PDF 100% frontend con contrato documentado.

## Prioridades sugeridas
- Semana 1: retirar logs sensibles y limpiar suscripciones.
- Semana 2: mejoras de formulario, navegacion y rutas.
- Semana 3: ajustes de estilos y tokens de diseno.

## Proximos pasos
Si quieres, aplico los cambios prioritarios y preparo un commit separado.
