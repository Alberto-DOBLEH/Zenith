# Zenith — Guía del proyecto

Aplicación web de seguimiento de hábitos para la materia Desarrollo Web 2.

## Stack

- **Frontend**: Angular 21 (standalone components, CSS puro con variables CSS + bootstrap-icons).
- **Backend**: Node.js + Express 5 + `pg`, patrón routes → controller → service.
- **Base de datos**: PostgreSQL en Supabase (proyecto remoto `fimeoxsgabbttjqtxwek`). Backend se conecta vía pooler como rol `postgres` (bypass RLS).

## Comandos útiles

- Backend: `cd backend && npm run dev` (nodemon, puerto 3000).
- Frontend: `cd zenith-frontend && npm start` (Angular dev server).
- Supabase: `supabase db push` para aplicar migraciones al remoto.

## Git

- **Estándar: todo cambio terminado se commitea y se manda a `main` sin preguntar** (verificar con `git status`/`git diff` antes, mensaje acorde al estilo del repo). Solo se omite el push si el usuario dice explícitamente que no.
- **Regla obligatoria:** por cada cambio que se haga, por más pequeño que sea, debe crearse un commit con mensaje claro y descriptivo y hacerse `git push origin main` inmediatamente después del commit. No acumular múltiples cambios en un solo commit sin razón justificada. Siempre verificar con `git status`/`git diff` antes de commitear.

## Convenciones backend

- Cada módulo vive en `backend/src/modules/<nombre>/` con `*.routes.js`, `*.controller.js`, `*.service.js`.
- Todas las rutas (salvo auth) pasan por `verifyToken` (JWT en header `Authorization: Bearer <token>`).
- Los servicios lanzan errores con `{ status, message }`; los controllers lo transforman en JSON.
- El esquema de BD usa **enums** para estados (ver `supabase/migrations/`).

## Seguridad y pruebas

- **Suite de pruebas de seguridad** (auth, IDOR, SQLi, XSS, headers, rate limit): `cd backend && npm test`. Levanta su propio servidor en el puerto **3100** (no toca el de dev en 3000) y requiere Supabase local corriendo (`npx supabase start`). Al terminar elimina los usuarios de prueba. Si se re-corre de inmediato, el test de rate limit queda reseteado por levantar servidor nuevo; si el de registro fallara por límite, subir `RATE_LIMIT_REGISTRO` al arrancar.
- **Hardening backend**: `helmet()` (headers de seguridad), CORS allowlist desde `CORS_ORIGIN` (comas; sin valor = todos los orígenes para dev), `express-rate-limit` en login (10 fallos/15 min, no cuenta éxitos) y registro (50/15 min), `GET /health`, error handler JSON genérico en producción (sin detalles de `pg`/stack), `validarId` en rutas con `:id`, y fail-fast en `server.js` si faltan `JWT_SECRET`/`DB_*`. `JWT_SECRET` se genera con `openssl rand -hex 32`.
- **`npm audit` backend**: 0 vulnerabilidades. **Frontend**: 11 hallazgos en `undici`/`esbuild` son solo del **tooling de build** de Angular 21 (no llegan al bundle desplegado); el fix real exige Angular 22, se dejan documentadas.

## Deploy

- **Supabase**: `supabase db push` aplica las migraciones al proyecto remoto. La conexión usa el rol `postgres` (bypass RLS); seguridad a nivel de app.
- **Backend (Render)**: env vars `DB_USER=postgres.fimeoxsgabbttjqtxwek`, `DB_HOST` (pooler `aws-0-us-west-1.pooler.supabase.com`), `DB_NAME=postgres`, `DB_PASSWORD`, `DB_PORT=6543`, `DB_SSL=true`, `JWT_SECRET` (`openssl rand -hex 32`), `JWT_EXPIRES_IN=7d`, `NODE_ENV=production`, `CORS_ORIGIN=https://<proyecto>.vercel.app`. Render asigna `PORT` automáticamente; no configurarlo. Nunca subir `.env` al repo (ya ignorado).
- **Frontend (Vercel)**: root directory `zenith-frontend`, build `ng build` (usa `environment.prod.ts` vía `fileReplacements`; actualizar su `apiUrl` al dominio real de Render antes de buildear), output `dist/zenith-frontend/browser`, y `vercel.json` con rewrites SPA (deep links → `index.html`). La ruta `**` muestra la página 404.
- Verificación post-deploy con curl: `GET /health` en Render, deep links (`/perfil`, `/notas`) → 200 en Vercel, y login/registro de extremo a extremo. La suite de seguridad puede apuntarse al deploy con `BASE_URL`.

## Plan de trabajo del frontend

El plan completo de implementación del frontend (arquitectura, sistema de diseño, secciones por prioridad y endpoints) vive en `Docs/plan-frontend.md`. Al retomar trabajo del frontend, consultarlo primero; las secciones se marcan ✅/⬜ según avance. Las secciones 1 a 6 están completas (núcleo, módulos de apoyo, pulido/perfil, estadísticas, gimnasio/rutinas y reestructuración de navegación + dashboard); lo que sigue se define con el usuario (p. ej. fase futura del gimnasio: estadísticas, cronómetro, ejercicios no planeados).

## Registro de cambios por fecha

Las entradas más recientes van al inicio. Al finalizar trabajo nuevo, agregar una entrada con la fecha del día y los cambios hechos.

### 2026-12-01 (4) — Acceso de demostración sin backend
- **Login**: botón temporal "Entrar en modo demostración" debajo del formulario (con nota "Datos de ejemplo. Los cambios no se guardan.") que llama a `AuthService.iniciarDemo()` y navega a `/dashboard` sin pedir credenciales.
- **Sesión demo**: `core/demo/demo-data.ts` guarda `zenith_demo=1` y `zenith_token=demo-local`; `AuthService` reconoce el modo, carga `DEMO_USUARIO` y evita `GET /usuario/perfil`. `cerrarSesion()` limpia el flag. El sidebar muestra un badge `demo` y el correo `demo@zenith.app`.
- **Datos mock**: `core/interceptores/demo.interceptor.ts` (registrado antes del token en `app.config.ts`) responde con `HttpResponse` + `delay(140)` cuando el flag está activo. Cubre perfil, dashboard, hábitos/tipos, estadísticas/mapa, bitácora, eventos, actividades, notas, finanzas (métodos, categorías, movimientos, préstamos/abonos), gimnasio (hoy, historial, detalle, splits, ejercicios) y avatares; las mutaciones devuelven mensajes simulados. Sin backend, todas las rutas cargan con datos de ejemplo y sin banners de error.
- **Quitar el modo**: eliminar el bloque `.acceso-demo` del login, el método `entrarComoDemo`/`iniciarDemo`, `core/demo/`, `demo.interceptor.ts` y su entrada en `app.config.ts`.
- **Verificado** con Chrome/CDP: el botón inicia sesión, `/dashboard` muestra racha 6, 78 %, $13,750.50 de saldo, $11,300 de entradas y $500 de gastos; las 8 rutas principales cargan sin errores. `ng test` **84/84** (nuevo spec de `AuthService` demo) y `ng build` OK. Commit `6e3da52`.

### 2026-12-01 (3) — Stats del dashboard compactas en móvil
- Las 5 tarjetas iniciales (racha, cumplimiento, saldo, entradas, gastos) pasan en ≤480 px a **mini-indicadores solo icono + número**, distribuidas en **3 arriba y 2 abajo** con una cuadrícula de 6 columnas (las dos últimas ocupan media fila).
- Las etiquetas se ocultan visualmente con la técnica `sr-only` (1×1 px + `clip`), así siguen disponibles para lectores de pantalla.
- `.stat-valor` usa `clamp(0.82rem, 3.9vw, 1rem)` para que montos como `$12,345.67` entren sin truncarse en 320 px; el contenedor baja a ~157 px de alto y cada tarjeta a ~74 px.
- Verificado con CDP a 320/360 px sin overflow ni truncamiento, `ng test` **83/83** y `ng build` OK. Commit `6bbad2c`.

### 2026-12-01 (2) — Ajustes responsive y objetivos táctiles en móvil
- **Auditoría** con Chrome headless/CDP a **360 y 320 px** en `/dashboard`, `/habitos`, `/calendario`, `/ideas`, `/finanzas`, `/entrenamiento`, `/rutinas` y `/perfil`: sin overflow horizontal; se detectaron controles por debajo de 44 px (botones de 37 px, tabs/chips de 30–35 px, selects/inputs de 33–35 px, iconos de 28×23 px) y modales con `95vw` que podían exceder el área útil del overlay.
- **Base global móvil** (`styles.css`, ≤768 px): `button` y botones principales a `min-height: 2.75rem`; iconos/cerrar/salir a 44×44; `input/select/textarea` a 44 px y fuente 1rem (evita zoom en iOS); overlay con padding 0.75rem; modales a `calc(100dvh - 1.5rem)`; `.modal-pie` con `flex-wrap` y botones `flex: 1 1 8rem`.
- **Dashboard**: stats en 2 columnas (la racha ocupa la fila completa), tarjetas compactas y `.stat-valor` con salto de línea para montos largos; `Ver todo` con área táctil de 44 px.
- **Calendario**: acciones del encabezado a ancho completo en ≤480 px; tarjeta mensual con menos relleno y `gap: 1px` para que las celdas lleguen a **44×54 px** en 360 px (38×54 en 320); modales a `min(..., 100%)`; muestras de color 44×44.
- **Finanzas**: pestañas a ancho igual, filtros con menos padding, modal de historial a `min(..., 100%)`.
- **Sidebar y layout**: cierre/salida a 44 px, `padding-bottom` con `env(safe-area-inset-bottom)` y botón flotante móvil a 44 px.
- **Verificado**: `ng test` **83/83**, `ng build` OK, y CDP sin controles <40 px ni overflow (solo celdas de 38 px en 320, inevitable en 7 columnas). Modal de evento/hábito: 296 px de ancho en 320 px, botones de 44+ px. Commit `f2a3d2c`.

### 2026-12-01 — Sidebar colapsable, usuario al pie y header eliminado
- **Header fuera**: se eliminó el componente `compartidos/header/` completo (TS/HTML/CSS/spec) y `LayoutPrincipal` ya no lo importa. El contenido arranca desde arriba; en móvil el menú se abre con un **botón flotante** (`.boton-menu-movil`, solo ≤768 px) porque el header era el único disparador.
- **Sidebar colapsable**: `UiService` conserva `sidebarColapsada` en `localStorage` (`zenith_sidebar_colapsada`) y expone `alternarSidebarColapsada()`. En escritorio el sidebar pasa de **244 px a 78 px**; se ocultan logo, título y etiquetas, quedan los iconos con `title`/`aria-label` y el activo conserva su barra coral. El botón de colapso está en la cabecera del sidebar (chevron); en móvil se oculta.
- **Usuario al pie**: se movió el acceso al perfil desde el header a `.sidebar-usuario`, con avatar, nombre, correo, enlace a `/perfil` y botón de **Cerrar sesión** (`AuthService.cerrarSesion()`). En modo colapsado queda el avatar centrado y el botón de salida debajo.
- **Móvil**: sidebar a `100dvh` (ya sin `--header-height`), ancho `min(84vw, 300px)`, cortina desde arriba y cierre con X; el estado colapsado no afecta al overlay móvil.
- **Specs**: se borró `header.spec.ts`; `sidebar.spec.ts` ahora cubre crear, colapsar/expandir y datos del usuario; `layout-principal.spec.ts` cubre abrir/cerrar el menú móvil. Requieren `provideHttpClient()` + `provideHttpClientTesting()` porque `Sidebar` inyecta `AuthService`.
- **Verificado**: `ng test` **83/83** (14 archivos), `ng build` OK, y CDP headless: header ausente, sidebar 244→78 px con etiquetas ocultas, usuario pegado al fondo (bottom = viewport), y en 360 px el botón flotante abre/cierra el sidebar. Commit `76149a9`.

### 2026-11-28 (2) — Rediseño visual de Zenith (identidad "amanecer")
- **Dirección**: se dejó el azul índigo anterior por una identidad propia: fondo noche azulado (`#0B0F1A`), superficie `#121826`, un único acento cálido coral/amanecer (`#FF8A5B` → `#FF6B3D`) para acciones/progreso y menta (`#5EEAD4`) como secundario. Ámbar/rosa/violeta quedan como datos, no como tema.
- **Tipografía**: `Sora` para títulos y números (tabulares), `Plus Jakarta Sans` para UI; ambas cargadas desde Google Fonts en `index.html`.
- **Aplicado en**: `styles.css` reescrito (tokens, botones con gradiente y sombra cálida, inputs con halo, tarjetas con brillo sutil, modales elevados con blur, estados de error/éxito, mensajes), `sidebar.css` (barra de 244 px, línea de horizonte, item activo con barra coral y halo), `header.css` (header translúcido con blur, avatar con anillo coral), `layout-principal.css` (más aire) y `dashboard.css` (saludo grande con punto de acento).
- **Colores quemados**: se sustituyeron los antiguos `#6366F1/#10B981/#EF4444/#F59E0B/#06B6D4/#EC4899` en CSS y TS (incl. `COLORES_EVENTO` y gráficas Chart.js) por la nueva paleta.
- **Verificado**: `ng test` **82/82**, `ng build` OK (solo warnings de presupuesto CSS), y revisión con Chrome headless + CDP a 1440 px y 360 px en `/autenticacion` y `/dashboard`: sin overflow horizontal, fuentes y gradientes aplicados, `h1` 40 px en escritorio / 30 px en móvil. Commit `23dfcda`.

### 2026-11-28 — Préstamos, vista mensual del Calendario y normalización visual del frontend
- **Préstamos (Finanzas)**: migración `20261025010000_prestamos.sql`, módulo backend `/api/prestamos` (listar/detalle/crear/abonar/historial) y frontend con pestañas, tarjetas, modales y filtros. `ME_PRESTAN` genera ENTRADA y `PRESTO` GASTO; los abonos generan el movimiento inverso y liquidan al saldo 0. Un 404 del endpoint se trata como "sin préstamos" (sin banner). Ojo: Render seguía sirviendo código anterior (`Cannot POST /api/prestamos`) hasta un Manual Deploy.
- **Calendario**: actividades con **múltiples avisos** (migración `20261025000000_actividades_multiples_avisos.sql`), dedup de correos, vista mensual con marcadores y modal de día con cuadrícula horaria.
- **Fix funcional**: la vista mensual había dejado fuera del HTML los 5 modales de crear/editar/detalle/eliminar eventos y actividades; se restauraron desde `523297f^` y se añadió un test que renderiza `.overlay form`. `ng test`: **82/82**.
- **Base de diseño compartida** (`styles.css` + `index.html`): se carga Plus Jakarta Sans, `lang="es"`, `box-sizing`, foco visible, tokens (`--radio`, `--ancho-contenido: 1360px`, `--modal-sm/md/lg/xl`, `--exito/error/advertencia/info`), botones con padding unificado, `.encabezado`/`.seccion-titulo`/`.estado-vacio`/`.vacio`/`.subtitulo-modal`, `.boton-crear` y tarjetas `.stat*` centralizadas (antes duplicadas en Dashboard/Finanzas/Estadísticas), `prefers-reduced-motion`.
- **Layout**: `.contenido-principal` centra el contenido con `max-width` y usa `100dvh`; la 404 también usa `100dvh`.
- **Auth**: se eliminaron los `<body>` anidados de los templates, los anchos fijos pasaron a `min(…, 100%)` y el botón de "Verificar correo" dejó de redeclarar `.boton-principal` (ahora usa el global).
- **Limpieza**: se quitaron duplicados de `.encabezado h1` en 7 pantallas, `.estado-inicial`, `.texto-error/.texto-exito` globales, el doble `.celda-cabecera` y el `!important` de `.titulo-actividades`; series de Entrenamiento con `flex-wrap` en ≤640 px; logs de debug de préstamos retirados.
- **Verificado**: `npx ng test --watch=false` **82/82** y `npx ng build` OK (solo warnings de presupuesto CSS ya conocidos en gimnasio/rutinas/finanzas). Commit final de la revisión: `9f96c5b`, todo pusheado a `main`.

### 2026-10-04 — Actividades en el Calendario + correos automáticos y fix de zona horaria de avisos
- **Migración** `supabase/migrations/20261004000000_actividades_correos_tz.sql` (aplicada al remoto con `npx supabase db push`):
  - `actividades`: tareas con `fecha_limite date` (todo el día), título ≤100, descripción ≤500, enum `PENDIENTE`/`COMPLETADA`, FK usuario CASCADE, índice `(usuario, fecha_limite)` y RLS sin policies + GRANTs (mismo patrón).
  - `correos_enviados` (UNIQUE `usuario, tipo, referencia, fecha`): dedup idempotente de los correos automáticos — un reinicio de Render no duplica envíos.
  - **tz**: `eventos.fecha_inicio/fecha_fin` y `recordatorios_evento.fecha_recordatorio` pasan a `timestamptz` convirtiendo los valores "muro local" con `AT TIME ZONE 'America/Monterrey'`. Ojo: `eventos_fechas_check (fecha_fin >= fecha_inicio)` hay que **DROP y re-ADD** entre las conversiones — validar a mitad de camino (una timestamptz vs. la otra naive) viola el CHECK aunque el orden final se conserve (primer push falló con SQLSTATE 23514). `enviado`/`fecha_envio` de recordatorios quedan en la migración (antes los creaba un `DO $$` en runtime en el job).
- **Backend**:
  - Nuevo módulo **`/api/actividades`** (`modules/actividades/`, montado en `app.js`): `GET /` con filtros combinables `fecha=YYYY-MM-DD` y `mes=YYYY-MM` (regex estricta, mes 01–12), `POST`, `PUT /:id` (título/descripción/fecha/estado; `[]` no aplica aquí — PUT sin campos → 400), `DELETE /:id`; ownership `WHERE ... AND usuario`, `validarId`.
  - **Crear evento** agrega **aviso automático 15 min antes** si `avisos` viene vacío/ausente (y no quedó en el pasado); con avisos se respeta el arreglo completo (pueden ser varios).
  - `recordatorios.job.js`: envía avisos entre **−30 min y +10 min** de `NOW()`; los vencidos hace >30 min se cierran **sin correo**; sin el `DO $$` de arranque.
  - Nuevo **`jobs/resumen.job.js`**: a `HORA_RESUMEN` (default `08:00`) en `ZONA_HORARIA` (default `America/Monterrey`, ambas en `backend/.env.example`) envía **resumen del día** (hábitos programados hoy sin completar/evitar + actividades que vencen hoy; no envía si no hay pendientes) y **"mañana vence"** (actividades con `fecha_limite = mañana`, agrupadas); dedup en `correos_enviados`; solo usuarios con correo verificado; arranca en `server.js`. `dashboard.service.js` exporta `filtroFrecuencia` para reuso. Plantillas nuevas con escape HTML (`esc`) en `correo.service.js`: `enviarResumenPendientes`, `enviarVencimientoActividad`; `enviarAvisoEvento` formatea fecha con `timeZone: ZONA_HORARIA`. Prueba manual sin dedup: `cd backend && node scripts/probar-resumen.mjs`.
- **Frontend (Calendario)**: botón "Nueva actividad" en el encabezado, **chips por día** en la cabecera de cada columna (`.chip-actividad`, rojo si vence hoy/está vencida y pendiente, gris tachada si completada) y sección "Actividades" en el aside con checkbox, edición y borrado con confirmación. Nuevo `core/servicios/actividades.service.ts` (SWR, clave `actividades` en `CLAVES_CACHE`). **Fix tz de avisos**: los avisos se mandan/leen como ISO con `Z` (`aInstante`/`aInputLocal`); antes `datetime-local` sin offset se interpretaba como UTC en Render y el correo salía con la hora desfasada.
- **Tests**: `ng test --watch=false` **81/81** (10 nuevos en `eventos.spec.ts` — CRUD de actividad, validación, `esVencida`, filtros por día, ISO Z en `guardar`, conversión avisos ISO→local en `abrirEditar`, auto-aviso). `ng build` OK (warnings preexistentes de presupuesto CSS; `eventos.css` 5.9 kB > 4 kB tolerado). Suite de seguridad ampliada: ids de `/api/actividades`, IDOR (A no ve/edita/borra la actividad de B) y test nuevo "actividades: validación de payloads, filtros y estados" (7 payloads inválidos, 4 filtros malos, PUT sin campos, 404, ciclo completar/listar/borrar + auto-aviso 15 min y respeto de avisos explícitos) — **pendiente de ejecutar**: Docker estaba caído (`docker.sock` inaccesible y `sudo` requiere password), correr `supabase start` y luego `cd backend && npm test` (y opcional `node scripts/probar-resumen.mjs` con correo real).
- **Docs**: `Docs/endpoints.md` con sección **Actividades** (4 endpoints), Crear/Editar evento con fechas ISO `Z` + auto-aviso, y sección final **"Tareas automáticas (jobs)"** (recordatorios, resumen, envs).
- **Pendiente del usuario**: redeploy del backend en Render (nuevo módulo + jobs + migración ya en BD) y, si quiere, `ZONA_HORARIA`/`HORA_RESUMEN` en Render (tienen defaults). Nota: el password de `.env.example` (remoto) ya no autentica — si se necesita query directa al remoto, actualizarlo.

### 2026-10-03 (2) — Fix keep-alive: el job de pg_cron fallaba por firma de pg_net
- **Síntoma**: Render seguía durmiendo a pesar del keep-awake (cold start de ~22 s medido con `curl -w "%{time_total}"` a `/health`; a los pocos segundos seguía warm a 0.3 s). El cron de GitHub (`keep-awake.yml`) solo corrió 4 veces ese día en vez de ~144 (bug conocido del cron de GitHub) — no sirve como fuente principal.
- **Causa**: `20260929000000_keep_awake_ping.sql` agendaba `net.http_get(url := '...', timeout := '120s')`, pero **pg_net no tiene parámetro `timeout`** — la firma real es `net.http_get(url text, params jsonb, headers jsonb, timeout_milliseconds int)`. Desde su creación, **cada** ejecución de `zenith-keep-awake` fallaba con `function net.http_get(url => unknown, timeout => unknown) does not exist` (diagnóstico con `cron.job_run_details`), así que nunca pegó ni una vez.
- **Fix**: migración `20261003000000_keep_awake_ping_firma_pg_net.sql` — re-agenda el job con `timeout_milliseconds := 120000` cada **5 min** (más margen dentro de la ventana de 15 min de Render) y dispara un `net.http_get` dentro de la propia migración, de modo que si la firma cambia en el futuro **el push falla en el momento**. Aplicada al remoto con `npx supabase db push` (el warning de Docker del final es solo el caché del catálogo, no afecta).
- **Inspección** (SQL Editor de Supabase): `select jobid, jobname, schedule from cron.job;` y `select status, return_message, start_time from cron.job_run_details order by start_time desc limit 10;` — debe decir `suc` cada 5 min (si dice `failed`, el `return_message` indica el porqué). Verificación conductual: `curl -w "%{time_total}"` a `/health` cada pocos minutos → siempre < 2 s; un valor >10 s = volvió el cold start.
- **Riesgo aceptado**: sin ping externo (decisión del usuario de no usar UptimeRobot/u.s.), si Supabase **pausa el proyecto por 7 días de inactividad** el job muere con él y volverán los cold starts.

### 2026-10-03 — Reestructuración de navegación y nuevo dashboard
- **Nuevos nombres en el sidebar (6 enlaces)**: Principal, Hábitos, **Calendario** (antes `/eventos`), **Ideas** (antes `/notas`), Finanzas y **Entrenamiento** (antes `/gimnasio`). Rutas renombradas en `app.routes.ts` con `redirectTo` de las viejas (heredan el `authGuard` bajo el layout); solo cambiaron rutas y textos de UI (`<h1>`, "Volver al entrenamiento", etc.), las carpetas/clases internas se conservan (decisión del usuario).
- **Hábitos + Estadísticas fusionados**: `/habitos` tiene barra de 2 pestañas (segmented control) — la pestaña Estadísticas incrusta `<app-estadisticas>` tal cual (se destruye al salir y recarga desde caché SWR al volver) y el estado se guarda en `?tab=estadisticas`. El `<header>` de `estadisticas.html` se quitó. **`/estadisticas` redirige con un micro-componente `principales/redireccion-tab/`** porque: (a) Angular NO conserva query params en `redirectTo` y (b) una ruta sin componente/children/redirectTo da `NG04014` aunque tenga `canActivate`.
- **Dashboard ampliado** (bloques con su propio loading/vacío y enlace "Ver todo"): fila de 5 stats rápidas (🔥 racha actual + % cumplimiento del mes desde `GET /estadisticas?periodo=mes`; saldo total, entradas y gastos del mes desde `GET /metodos-pago` + `GET /movimientos` filtrado en cliente), **tarjeta "Entrenamiento de hoy"** desde `GET /entrenamientos/hoy` (sin split → CTA a `/rutinas`; descanso; sesión del día con #ejercicios y "Empezar"; EN CURSO → badge pulsante + "Continuar"), y los Bloques existentes (hábitos de hoy con su interacción completa — el estado vacío ahora vive dentro de su tarjeta — y eventos próximos con "Ver todo" → `/calendario`).
- **Tests**: `ng test --watch=false` **71/71** (5 nuevos: pestañas/redirect en `habitos.spec` — incluye prueba del redirect `/estadisticas` con query param vía `RouterTestingHarness` — y 4 del `dashboard.spec` con mocks de estadísticas/finanzas/gimnasio). `ng build` OK (solo warnings preexistentes de CSS budgets). Ojo: en los specs, `fixture.whenStable()` **no** corre change detection — hace falta `fixture.detectChanges()` después para que corra `ngOnInit` y se pinte el DOM. Backend sin cambios; suite de seguridad no corrida (Docker apagado).
- **Docs**: `Docs/plan-frontend.md` con **Sección 6** (6.1 rutas, 6.2 pestañas, 6.3 dashboard, 6.4 verificación).

### 2026-10-02 (4) — UX de Gimnasio/Rutinas:404 sin banner + botones unificados
- **Carga inicial tolera 404**: si `GET /hoy`, historial, splits o ejercicios responden **404** (p. ej. backend en Render sin redeploy del módulo), Gimnasio/Rutinas muestran el estado vacío con su CTA de crear **sin** banner de error feo ("Http failure response..."); otros códigos (500, red) sí siguen mostrando `mensaje-error`. Verificado en vivo: `zenith-5sdh.onrender.com/api/splits` → 404 (Render corre código anterior al commit del backend). **Acción pendiente del usuario: redeploy del backend en Render** (Manual Deploy); el frontend ya quedó tolerante.
- **Botones unificados con el patrón de hábitos/eventos** (`.boton-principal.boton-crear`): en Finanzas (3 botones "Nuevo/Nueva", antes `boton-secundario boton-agregar` más chicos), Gimnasio ("Administrar rutinas") y Rutinas ("Nuevo" split/ejercicio). CSS: `.boton-agregar` renombrado a `.boton-crear` con el mismo padding (`0.6rem 1.1rem`) de hábitos; padding que faltaba en `.sesion-cabecera button` (Iniciar), `.boton-finalizar`, `.estado-vacio .boton-principal/.boton-secundario` y `.boton-volver` (antes botones `<a>` sin relleno).
- **Tests**: `ng test --watch=false` **62/62** (3 nuevos: 404→estado vacío en gimnasio, 500→banner en gimnasio, 404→sin banner en rutinas). `ng build` OK (warnings de CSS budgets; gimnasio 7.94 kB, cerca del error de 8 kB).

### 2026-10-02 (3) — Frontend del gimnasio: pantallas Gimnasio y Rutinas
- **Nuevo `core/servicios/gimnasio.service.ts`**: los 18 endpoints del módulo (ejercicios, splits, sesiones, entrenamientos, series) con el patrón `ApiService` + `CacheService.swr`; interfaces que calcan las respuestas del backend (incl. `PlanHoy` con `pr`/`ultima_vez`, `ejercicios` como conteo en `SplitResumen` y `FiltrosHistorial` con índice para `api.get`). Claves nuevas en `CLAVES_CACHE`: `gimnasioHoy`, `gimnasioHistorial`, `splits`, `ejercicios` (series/iniciar/finalizar invalidan hoy+historial; gestión invalida splits+ejercicios+hoy).
- **Pantalla `/gimnasio`** (`principales/gimnasio/`): **único enlace en el sidebar** (`bi-fire`, después de Finanzas). Tarjeta "Hoy" con 3 estados (sin split activo → CTA a `/rutinas`; descanso; sesión con plan + PR con trofeo en su unidad + "Última vez" + Iniciar). **Modo en curso**: badge "EN CURSO" pulsante, hora de inicio, Finalizar con confirmación, por ejercicio series registradas (editar/eliminar inline) y fila de nueva serie (reps/peso/kg-lbs/➕) con `numero_serie = max + 1` y validación local; receta desde `GET /hoy` con fallback `GET /splits/:id` si la sesión activa ≠ hoy, series desde `GET /entrenamientos/:id`. Historial con filtro de mes (nombres, valor `YYYY-MM`), clic → modal detalle (series por ejercicio) y 🗑 con confirmación.
- **Pantalla `/rutinas`** (`principales/rutinas/`, ruta lazy **sin** enlace en sidebar; botón "← Volver al gimnasio"): rejilla Splits (activar/ver/editar/eliminar, badge "Activo", #sesiones) + Catálogo (filtro de grupo y búsqueda **en cliente**, CRUD con `datalist`). Modales: crear/editar split (solo nombre), detalle del split (sesiones Lunes→Domingo con receta numerada + "Agregar día"), nueva/editar sesión (nombre + día, eliminar dentro), receta del día (doble lista con ↑↓/quitar y toggle del catálogo), crear/editar ejercicio y confirmación genérica (split/sesión/ejercicio).
- **Rutas**: `gimnasio` y `rutinas` lazy bajo `authGuard` en `app.routes.ts`.
- **Tests**: `ng test --watch=false` **59/59** (24 nuevos: 11 gimnasio — estados, iniciar, modo activo con series, `numero_serie`, finalizar con confirmación, detalle, filtro de mes; 13 rutinas — modales, validación de split, filtros cliente, detalle con sesiones, receta orden/toggle/mover, guardar receta con orden, confirmaciones). `ng build` OK (warnings de CSS budgets: gimnasio 7.85 kB, rutinas 6.94 kB — se recortó gimnasio para no pasar el error de 8 kB).
- **Docs**: `Docs/plan-frontend.md` con **Sección 5** y endpoints a consumir al día. Smoke del backend re-corrido: 55/55.
- Fuera de alcance (fase futura): estadísticas/PRs históricos, cronómetro en vivo, "iniciar otra sesión", ejercicio no planeado en el entrenamiento en curso.

### 2026-10-02 (2) — Backend del módulo de gimnasio (5 módulos, 18 endpoints)
- **5 módulos nuevos** montados en `app.js` (routes → controller → service, `verifyToken`, `validarId`, ownership `WHERE ... AND id_usuario`):
  - `/api/ejercicios`: catálogo **universal sin `id_usuario`** — `GET /` con filtros `grupo` (exacto ci) y `q` (`ILIKE`), `POST` (409 nombre dup ci), `PUT /:id`, `DELETE /:id` → **409 si está en receta o tiene series**.
  - `/api/splits`: `GET /` (con `es_activo` y # de sesiones), `GET /:id` (detalle con receta anidada por `orden`), `POST` **transaccional** con `sesiones`+`ejercicios` opcionales, `PUT /:id` (nombre), `PUT /:id/activar` (transacción; la BD garantiza un único activo), `DELETE /:id` → 409 con historial, `POST /:id/sesiones` → 409 día ocupado. Validaciones en `splits/validaciones.js`: `dia_asignado` 1-7 (1 = lunes), día/orden/ejercicio repetidos, longitudes.
  - `/api/sesiones`: `PUT /:id` (nombre/día, 409 día ocupado), `PUT /:id/ejercicios` **reemplaza** la receta completa (patrón `dias` de hábitos; `[]` la vacía), `DELETE /:id` → 409 con historial.
  - `/api/entrenamientos`: **`GET /hoy` registrado antes de `/:id`** (fecha como texto vía `to_char`, `dia_semana` 1-7, split activo, sesión de hoy, `entrenamiento_activo`, ejercicios con **PR normalizado a kg** — `lbs × 0.45359237` — y `ultima_vez`), `POST` iniciar (`{}` = sesión de hoy, o `{id_sesion_plan}` explícito; 400 sin split activo/descanso, 409 activo — índice único en BD), historial `GET /` con `?fecha=`/`?mes=`, `GET /:id` (series agrupadas por ejercicio), `PUT /:id/finalizar` (409 doble), `DELETE /:id`, `POST /:id/series` (crear serie desde entrenamientos).
  - `/api/series`: `PUT /:id` (o solo `repeticiones`, o `peso`+`unidad_peso` juntos → 400 si faltan), `DELETE /:id`.
- **`config/fecha.js`**: nuevos `zonaSQL`, `fechaEnZonaSQL`, `mesEnZonaSQL` (header `X-Timezone`, default UTC, patrón ya usado por `verifyToken`).
- **Series**: UNIQUE `(id_entrenamiento, id_ejercicio, numero_serie)` → 409 en duplicado; PR se devuelve con la unidad en que se logró.
- **Pruebas de seguridad**: de **12/12 → 14/14** — IDs inválidos ampliados con los 5 endpoints `:id`, IDOR con recursos de B (split/sesión/entrenamiento/serie → 404 y `GET /splits` de A sin los de B), y 2 tests nuevos: *"gimnasio: catálogo, splits y sesiones"* (seed ≥40, filtros, 15 casos de split 400/404, split activo único, receta, 409s) y *"gimnasio: flujo de entrenamiento, series y PR"* (split de 7 días para `/hoy` siempre resoluble, 7 casos de serie, 75 kg vs 225 lbs → PR 225 lbs, edición de serie, finalizar/historial/detalle, borrados, sin split → 400). `after()` limpia `ejercicios` con `nombre LIKE 'PRUEBA_GIM_%'`.
- **Docs**: `Docs/endpoints.md` con las secciones de los 5 módulos (18 endpoints), incl. ejemplo de `GET /hoy` y el flujo iniciar→series→finalizar.
- Verificado: smoke manual de 55 verificaciones (`/tmp/opencode/smoke-gimnasio.mjs`, servidor en 3200) y `npm test` **14/14**.

### 2026-10-02 (1) — Módulo de gimnasio: esquema en Supabase (6 tablas)
- **Migración** `supabase/migrations/20261002000000_gimnasio.sql` (aplicada a local con psql y al remoto con `npx supabase db push`):
  - Enum `unidad_peso` (**`kg`/`lbs`**, minúsculas tal como se definió para el módulo).
  - `ejercicios`: **catálogo universal sin `id_usuario`** (`nombre` UNIQUE, `grupo_muscular`), para que no se dupliquen y los PRs se unifiquen entre splits.
  - `splits` (id_usuario FK CASCADE, nombre, `es_activo`): **un único split activo por usuario** garantizado con índice parcial `UNIQUE (id_usuario) WHERE es_activo`.
  - `sesiones_plan` (id_split FK CASCADE, nombre_sesion, `dia_asignado smallint CHECK 1-7`): molde de días; UNIQUE `(id_split, dia_asignado)`.
  - `ejercicios_por_sesion` (id_sesion_plan FK CASCADE, id_ejercicio **FK RESTRICT**, orden > 0): UNIQUE `(id_sesion_plan, orden)` y UNIQUE `(id_sesion_plan, id_ejercicio)`.
  - `entrenamientos_historial` (id_usuario FK CASCADE, id_sesion_plan **FK RESTRICT** para no borrar el molde con historial, `fecha_inicio timestamptz DEFAULT now()`, `fecha_fin` nullable con `CHECK fecha_fin >= fecha_inicio`); índice `(id_usuario, fecha_inicio DESC)`.
  - `series_historial` (id_entrenamiento FK CASCADE, id_ejercicio **FK RESTRICT** — redundante a propósito para PRs sin JOINs, `numero_serie`/`repeticiones`/`peso` con CHECKs > 0, `unidad_peso`): UNIQUE `(id_entrenamiento, id_ejercicio, numero_serie)` (la numeración es por ejercicio, no global en el entrenamiento) e índice `(id_ejercicio, peso DESC)` para el PR de cada ejercicio.
  - RLS habilitado sin policies (el backend entra como `postgres`) + GRANTs a `anon`/`authenticated`/`service_role`, igual que el resto del esquema.
- Smoke test local (transacción con ROLLBACK): CRUD básico OK y restricciones verificadas (segundo split activo → unique_violation, `dia_asignado=9` → check_violation).
- Pendiente: backend (routes/controller/service `/api/gimnasio*` o similar) y frontend cuando se defina la UI; de aquí en adelante el usuario solo planea cambios de frontend.

### 2026-10-01 (7) — Filtros de movimientos (tipo, método, fecha y mes)
- **Barra de filtros dentro del contenedor de Movimientos** (selects tipo/método/**mes con nombres de mes** y input `date` + botón ✕ para limpiar): consumen `GET /api/movimientos?fecha|mes|tipo|metodo` (los 4 filtros planeados, combinables). El select de mes muestra "Enero…Diciembre" pero su `value` es `YYYY-MM` del año actual (lo que espera el backend).
- **`formFiltros` + `aplicarFiltros()`**: arma solo los parámetros con valor → `FinanzasService.obtenerMovimientos(filtros)` (sin filtros usa la caché SWR; con filtros pide directo para no contaminarla). Cancela la petición anterior al cambiar de filtro (last-wins) y limpia `error`.
- **Fecha y mes son mutuamente excluyentes en la UI** (elegir una limpia la otra) para evitar combinaciones contradictorias.
- **Dos listas**: `movimientos` (completa, alimenta las 3 stats) y `movimientosVisibles` (la que se muestra); limpiar filtros restaura la lista completa sin ir al servidor. `recargarMovimientos` (tras crear uno) recarga todo y re-aplica los filtros activos.
- Estados nuevos en la sección: spinner "Aplicando filtros..." (`filtrando`), vacío "No hay movimientos con esos filtros." y contador = movimientos visibles.
- Verificado: `ng build` OK (aviso de CSS 5.02 kB vs presupuesto 4 kB, tolerado igual que el de eventos), `ng test --watch=false` **35/35** (4 tests nuevos: llamada con filtros, fecha limpia mes, limpiar restaura la lista, meses con nombre pero valor `YYYY-MM`). Nota: el spec usa `vi.fn()` porque el proyecto corre con **vitest/globals**, no jasmine.

### 2026-10-01 (6) — Modal de movimientos (gasto / entrada / transferencia)
- **Botón "Nuevo"** en el encabezado de la sección Movimientos (junto al contador) que abre el modal.
- **`formMovimiento`** arranca con un select de tipo (GASTO por defecto) y los campos se despliegan según la selección:
  - **Gasto / Entrada**: cantidad, método de pago (select de todos los métodos), categoría (**filtrada por tipo**: solo `GASTO` en gasto, solo `ENTRADA` en entrada; aviso si no hay categorías de ese tipo), fecha (default hoy) y descripción opcional.
  - **Transferencia**: solo cantidad + método origen + método destino (el select de destino **excluye el origen**; aviso si hay menos de 2 métodos).
- Validación en `guardarMovimiento`: cantidad > 0 y método requeridos (validators), categoría requerida en gasto/entrada y destino ≠ origen validados en código; payload solo con los campos del tipo elegido → `POST /api/movimientos`.
- `FinanzasService.crearMovimiento` invalida `movimientos` y `metodosPago` (los saldos cambian); al guardar se recargan ambas listas, se cierra el modal y se muestra el `message` del backend.
- Verificado: `ng build` OK (aviso de presupuesto de CSS en finanzas, igual que el existente de eventos), `ng test --watch=false` **31/31** (4 tests nuevos: apertura con GASTO por defecto, transferencia oculta categoría/fecha/descripción, filtro de categorías por tipo, exclusión del origen en destinos).

### 2026-10-01 (5) — Finanzas: modales conectados al backend
- **Nuevo `core/servicios/finanzas.service.ts`**: `obtenerMetodosPago`, `crearMetodoPago`, `obtenerCategorias`, `crearCategoria`, `editarCategoria`, `obtenerMovimientos` — patrón `ApiService` + `CacheService.swr`; claves nuevas en `CLAVES_CACHE` (`metodosPago`, `categorias`, `movimientos`) invalidadas en cada mutación. Las interfaces (`MetodoPago`, `Categoria`, `Movimiento`) ahora viven en el service (calcan las respuestas del backend, sin `id_usuario` en los listados).
- **Componente `finanzas`**: `ngOnInit` → `cargarDatos()` con las 3 cargas en paralelo (patrón `Subscription[]` + `OnDestroy`), `guardarMetodo`/`guardarCategoria` llaman al service, cierran el modal, muestran el `message` del backend en `mensajeExito` y recargan la lista; errores → `manejarError` en `mensajeForm` del modal, con `guardando` en los botones.
- **Modal de método de pago ahora es solo de creación**: se quitó la edición (el backend no tiene `PUT /api/metodos-pago`) — lápiz en filas, `modoEdicionMetodo` y `abrirEditarMetodo` eliminados. El de categorías conserva crear/editar (PUT conectado).
- Verificado: `ng build` OK, `ng test --watch=false` **27/27** (spec con `FinanzasService` mockeado; test de editar método reemplazado por editar categoría).

### 2026-10-01 (4) — Backend del módulo de finanzas (métodos de pago, categorías, movimientos)
- **3 módulos nuevos** montados en `app.js` (routes → controller → service, `verifyToken`, `validarId`, ownership con `WHERE ... AND id_usuario`):
  - `modules/metodos_pago` → `/api/metodos-pago`: `GET /`, `POST /`, `DELETE /:id_metodo`. **No tiene PUT** (decisión: el saldo no se edita a mano, lo manejan los movimientos; y la edición de nombre/tipo tampoco se pidió).
  - `modules/categorias` → `/api/categorias`: `GET /`, `POST /`, `PUT /:id_categoria`, `DELETE /:id_categoria` (borrar deja los movimientos sin categoría por `ON DELETE SET NULL`).
  - `modules/movimientos` → `/api/movimientos`: `GET /` con filtros combinables (`fecha=YYYY-MM-DD`, `mes=YYYY-MM`, `tipo=`, `metodo=`), `GET /:id_movimiento`, `POST /`.
- **`POST /api/movimientos` en transacción**: valida enum/cantidad > 0/formatos, pertenencia de método origen, destino y categoría (anti-IDOR), destino ≠ origen y solo en TRANSFERENCIA; inserta y actualiza saldos (gasto `−`, entrada `+`, transferencia `−` origen / `+` destino). **Saldo negativo permitido** (decisión del usuario). Fecha default = `CURRENT_DATE`.
- **Migración** `20261001010000_metodos_pago_unico_nombre_tipo.sql` (local + remoto): la restricción pasó de `UNIQUE(id_usuario, nombre)` a `UNIQUE(id_usuario, nombre, tipo)` para permitir dos "Banamex" (débito y crédito). `auth.service.registrarUsuario` ajustado a `ON CONFLICT (id_usuario, nombre, tipo)`.
- **Reglas**: `DELETE /api/metodos-pago/:id` con movimientos → **409** (FK RESTRICT, no se borra historial); duplicados (nombre, tipo) en métodos y categorías → 409; sin PUT de métodos de pago.
- **Suite de seguridad**: **12/12** — nuevo test "finanzas: validación de payloads, reglas de negocio y filtros" (11 payloads inválidos, 4 filtros malos, saldos verificados: gasto resta, transferencia mueve, 409/200 de DELETE), IDOR ampliado (A no accede ni ve métodos/categorías/movimientos de B) y validación de ids con los 3 endpoints `:id`.
- **Docs**: `Docs/endpoints.md` con las secciones de los 3 módulos (11 endpoints). Verificado además con smoke manual completo (registro→login→CRUD→saldos 200/10200→IDOR) contra Supabase local.

### 2026-10-01 (3) — Modales de creación/edición en Finanzas (métodos de pago y categorías)
- Dos modales con el patrón de Hábitos (`.overlay` + `.modal` con cabecera/cuerpo/pie, `ReactiveFormsModule`): **Nuevo/Editar método de pago** (nombre, tipo Débito/Efectivo/Crédito, y "Saldo inicial" solo al crear) y **Nueva/Editar categoría** (nombre, tipo Gasto/Entrada).
- Gatillos: botones "Nuevo"/"Nueva" en el título de cada sección; lápiz en cada fila de método de pago; los chips de categoría ahora son botones (hover + lápiz) que abren la edición.
- **Sin backend**: `guardarMetodo`/`guardarCategoria` solo actualizan los signals locales (ids locales con `id_usuario: 0`) y muestran `mensajeExito`, para poder probar la UI antes de conectar el service. Validación con `Validators.required` + `maxLength(50)` (calza con los `varchar(50)` de la BD).
- Pendiente: modal de movimientos (gastos/entradas/transferencias) cuando el usuario defina su funcionamiento.
- Verificado: `ng build` OK, `ng test --watch=false` **27/27** (3 tests nuevos de apertura de modales).

### 2026-10-01 (2) — Pantalla Finanzas (scaffold frontend para el módulo)
- Nuevo componente `zenith-frontend/src/app/principales/finanzas/` (`finanzas.ts/html/css` + spec), ruta `/finanzas` en `app.routes.ts` (lazy bajo `authGuard`) y enlace "Finanzas" (`bi-wallet2`) en el sidebar después de Notas.
- Estructura idéntica al patrón de las pantallas existentes (encabezado, `mensaje-error`/`mensaje-exito`, rama `cargando`, secciones `.tarjeta`, estados vacíos): 3 stats (saldo total, entradas del mes, gastos del mes), rejilla Métodos de pago + Categorías, y lista de Movimientos con cantidad con signo según tipo (verde entrada / rojo gasto / ámbar transferencia).
- **Todavía no consume backend**: las interfaces `MetodoPago`, `Categoria` y `Movimiento` están exportadas desde el componente y calcan el esquema de la migración `20261001000000_finanzas.sql`; los signals arrancan vacíos para conectar el service cuando existan los endpoints.
- Verificado: `ng build` OK, `ng test --watch=false` **24/24** (3 tests nuevos del spec).

### 2026-10-01 — Módulo de finanzas: esquema en Supabase (tablas + "Efectivo" automático)
- **Migración** `supabase/migrations/20261001000000_finanzas.sql` (aplicada a local y remoto con `npx supabase db push`):
  - Enums: `tipo_metodo_pago` (DEBITO/EFECTIVO/CREDITO), `tipo_categoria` (GASTO/ENTRADA), `tipo_movimiento` (GASTO/ENTRADA/TRANSFERENCIA).
  - `metodos_pago` (id_metodo, id_usuario FK CASCADE, nombre, tipo, saldo_actual numeric(12,2) DEFAULT 0; UNIQUE(id_usuario, nombre)), `categorias` (id_categoria, id_usuario FK CASCADE, nombre, tipo; UNIQUE(id_usuario, nombre, tipo)) y `movimientos` (id_movimiento, id_usuario FK CASCADE, id_metodo_pago NOT NULL FK RESTRICT, id_categoria nullable FK SET NULL, tipo_movimiento, cantidad `CHECK > 0`, fecha date DEFAULT hoy, descripcion, id_metodo_pago_destino nullable FK RESTRICT). Checks: destino solo en TRANSFERENCIA y distinto del origen. Índices en `(id_usuario, fecha DESC)` y `id_metodo_pago`. RLS habilitado sin policies (el backend entra como `postgres`, bypass RLS).
  - **Backfill**: INSERT del método "Efectivo" (tipo EFECTIVO, saldo 0) para todos los usuarios existentes (4 en local).
- **Backend**: `auth.service.registrarUsuario` ahora inserta el método "Efectivo" (`ON CONFLICT (id_usuario, nombre) DO NOTHING`) después de crear el usuario, cumpliendo "Efectivo se crea junto con el usuario".
- Verificado: `node --check` OK, esquema local inspeccionado con `\d movimientos`, suite de seguridad **11/11** (el registro crea usuarios OK con el insert extra).

### 2026-09-28 (4) — Keep-alive fiable con pg_cron + pg_net (GitHub Actions resultó no confiable)
- **Diagnóstico**: el workflow `keep-awake.yml` está activo y bien configurado, pero el cron de GitHub Actions **solo se disparó 2 veces en 8 h** (vs ~48 esperados). Es un bug conocido y activo de GitHub (discusiones ago-2026 "scheduled cron workflows stopped firing" + drift de horas); no hay nada configurable desde el repo. Por eso seguían habiendo cold starts. Vercel no sirve como respaldo: su plan Hobby solo permite crons de 1 vez al día.
- **Solución**: migración `supabase/migrations/20260929000000_keep_awake_ping.sql` — `pg_cron` + `pg_net` en la BD de Supabase hacen `GET https://zenith-5sdh.onrender.com/health` **cada 7 min** (margen contra la ventana de 15 min de Render y posibles retrasos de pg_cron; `timeout := '120s'` para soportar el cold start). Idempotente: quita el job previo por `jobid` y re-programa `zenith-keep-awake`.
- **Aplicado al remoto** con `npx supabase db push` (credenciales cacheadas por el CLI; el primer intento falló por `job_id` → era `jobid` de `cron.job`, corregido y re-pusheado; verificación: "Remote database is up to date"). Extensiones `pg_cron` y `pg_net` confirmadas disponibles en el proyecto. Para inspeccionar: `select * from cron.job;` y `select * from cron.job_run_details order by start_time desc limit 5;` en el SQL Editor de Supabase.
- El workflow de GitHub se **mantiene** (inofensivo, a veces sí pega) y actúa como respaldo redundante.

### 2026-09-28 (3) — Navegación instantánea (caché SWR) + Render siempre despierto
- **`CacheService`** (`zenith-frontend/src/app/core/servicios/cache.service.ts`): caché en memoria con patrón **stale-while-revalidate** y claves compartidas (`CLAVES_CACHE`). Comportamiento: caché fresca (TTL 60 s) → emite sin ir al servidor; sin caché o vencida → emite primero la vieja (la pantalla se pinta al instante, `cargando` baja sincrónico) y refresca en segundo plano; si el refresco falla habiendo caché vencida, se conserva el valor viejo sin error. `invalidar(...claves)`, `invalidarPrefijo()` y `limpiar()`.
- **Services conectados**: `habitos.obtener`/`obtenerTipos` (tipos = TTL ∞), `eventos.obtener`, `notas.obtener`, `dashboard.obtenerResumen`, `estadisticas.obtenerGenerales`/`obtenerMapa`, `bitacora.obtenerPorPeriodo` (`bitacora:<periodo>`), `avatares.obtener` (TTL ∞).
- **Invalidaciones por mutación**: crear/editar/eliminar hábito → `habitos + dashboard + estadisticas:*`; CRUD eventos → `eventos`; crear/editar nota → `notas`; `bitacora.registrar` (dashboard, modal-timer) → `dashboard + estadisticas:* + bitacora:*`.
- **Seguridad de sesión**: `auth.login` y `auth.cerrarSesion` llaman `cache.limpiar()` para que un cambio de usuario en el mismo navegador no vea datos del anterior (bug detectado en revisión; cubierto por test).
- **Cero cambios en los componentes**: todos usan `.set()` en `next`, por lo que las dobles emisiones (caché + refresco) son idempotentes.
- **Render siempre despierto (opción C)**: nuevo workflow `.github/workflows/keep-awake.yml` — cron de GitHub Actions cada 10 min que golpea `GET /health` en Render con reintentos (4 intentos, `--max-time 120` por cold start). Repo público → cron gratis. Evita el apagado tras 15 min de inactividad del plan gratuito (cold start de ~50 s). GitHub pausa cronés tras 60 días sin actividad en el repo.
- Verificado: `ng build` OK, `ng test` **21/21** (7 tests nuevos de `CacheService`), YAML del workflow válido. Backend sin cambios.

### 2026-09-28 (2) — Limpieza de código no usado (frontend + backend)
- **Endpoints GET sin consumidor eliminados** (los services `*PorId` siguen como helpers internos de editar/eliminar): `GET /api/habito/:id_habito`, `GET /api/eventos/:id_evento`, `GET /api/notas/:id_nota`, `GET /api/notas/por-fecha` (service/controller borrados del todo) y `GET /api/estadisticas/habito/:id_habito` (función de service y controller borradas). Ahora esas rutas responden 404.
- **`GET /api/dashboard` simplificado**: ya no calcula ni devuelve `racha_actual`, `habitos_completados`, `habitos_pendientes`, `habitos_recaida` ni `porcentaje_cumplimiento` (se eliminó la query de racha, la más pesada). Responde solo `{ fecha, habitos }`; las métricas viven en `/api/estadisticas`.
- **Módulo `/api/pomodoro` se conserva** (5 rutas): decisión del usuario, posible reuso con eventos a futuro.
- **Dependencias backend sin uso removidas**: `nodemailer`, `resend`, `bcryptjs` (`npm uninstall`). Además `npm audit fix` por un advisory moderado nuevo en `qs` → **0 vulnerabilidades**.
- **Frontend**: métodos muertos eliminados de los servicios (`habitos.obtenerPorId`, `eventos.obtenerPorId`, `notas.obtenerPorFecha`, `estadisticas.obtenerDeHabito` + interfaz `EstadisticasHabito`); `ResumenDashboard` reducido a `{ fecha, habitos }` (spec del dashboard actualizado).
- **Suite de seguridad adaptada** a los endpoints retirados: validación de ids ahora probada con `PUT` (las rutas GET por id ya no existen), nuevo bloque "rutas eliminadas → 404", payload SQLi movido de `notas/por-fecha` a `PUT /api/habito/' OR 1=1--`, y la verificación de XSS lee ahora por los listados `/api/notas` y `/api/eventos`. **11/11 pass**.
- **Docs**: `Docs/endpoints.md` sin las 5 secciones retiradas y con la respuesta de `/api/dashboard` actualizada; `Docs/plan-frontend.md` con la Sección 2.1 corregida (modal-timer, no página `/pomodoro`), marcas ✅ en 3.1/3.2/3.3 y lista de "Endpoints a consumir" al día.
- Verificado: `node --check` OK, `ng build` OK, `ng test` **14/14**, `npm test` **11/11**, smoke manual (dashboard `{fecha,habitos}`, rutas eliminadas 404, `/estadisticas/mapa` 200) y usuario de prueba limpiado. Supabase local corriendo en 54322.

### 2026-09-28
- **Primer cambio (dashboard, hábitos y nueva pantalla Estadísticas)**:
  - **Dashboard**: eliminadas las 4 tarjetas de stats (racha/completados/pendientes/cumplimiento) y la sección de gráficas "Progreso"; quedan saludo, hábitos de hoy y eventos próximos. Todo el código Chart.js se quitó de `dashboard.ts` (signals, effects, `dibujar*`, `recalcularResumen`, `recargarGraficas`).
  - **Pantalla Hábitos**: cada fila ahora muestra la frecuencia formateada (Diario / Semanal con días / Mensual con día), el objetivo de tiempo (`25 min` / `1 h`) o de repetición (`10 repeticiones`), y badge "Pomodoro" si `pomodoro_habilitado`. El modal de detalles agregó fila "Pomodoro" y objetivo formateado (`DetallesHabito` ahora incluye `tipo_habito` y `pomodoro_habilitado`). Nueva util compartida `zenith-frontend/src/app/core/utilidades/habito-formato.ts` (`textoFrecuencia`, `textoTiempo`, `textoObjetivo`).
  - **Modal-timer ampliado**: `.tiempo` `clamp(3.5rem, 10vw, 4.75rem)` (antes 2.4rem), círculo `clamp(14rem, 50vh, 20rem)` (antes 14rem), etiqueta de fase a 1.3rem bold con color (TRABAJO índigo / DESCANSO verde, con el anillo del conic-gradient también verde en descanso), ciclos 1rem, modal `.modal-timer` de 34rem (el global es 28rem).
  - **Nueva pantalla Estadísticas** (`/estadisticas` en `app.routes.ts` + enlace "Estadísticas" con `bi-graph-up` en el sidebar, después de Eventos): tarjetas de racha general actual/máxima + cumplimiento del mes (`GET /api/estadisticas`), gráficas migradas desde el dashboard (línea semanal desde `bitacora?periodo=semana` + doughnut mensual, mismo patrón viewChild + effect), y **mapa tipo GitHub por hábito** de 26 semanas (grid lunes→domingo, celdas de 12px, 3 estados: nivel 2 verde sólido `#10B981`, nivel 1 verde al 40%, nivel 0 gris; no programado/futuro transparente, `overflow-x` en móvil, tooltip `title` con fecha y estado). Componente en `principales/estadisticas/` con spec.
  - **Backend — nuevo `GET /api/estadisticas/mapa?periodo=semestre`** (`estadisticas.routes/controller/service`): matriz `generate_series` desde `min(creación de hábitos, inicio del período)` × `filtroFrecuencia` con `f.fecha >= fecha_creacion` + LEFT JOIN `registro_habitos`. Por hábito calcula `racha_actual`/`racha_maxima` **solo sobre días programados** (corrige el racha=0 de hábitos semanales del endpoint `habito/:id`) y `dias[{fecha, estado, nivel}]` con **inversión para evitados** (sin registro o `EVITADO` → buen día/nivel 2; `RECAIDA` → mal día/nivel 0; `PARCIAL` → nivel 1). Respuesta: `{ periodo, inicio, fin, habitos: [{ id_habito, nombre, tipo_habito, racha_actual, racha_maxima, dias }] }`. La racha general NO cambia (sigue excluyendo evitados, decisión del usuario).
  - **Docs**: `Docs/endpoints.md` agregó el endpoint `/api/estadisticas/mapa`, además de `GET /api/auth/verificar-email/:token` y `GET /health` que faltaban. `Docs/plan-frontend.md` agregó la Sección 4.
  - **BD local**: la BD local de Supabase estaba atrasada (solo 2 de 4 migraciones); se aplicaron `20260825000000_habito_pomodoro_habilitado.sql` y `20260826000000_verificacion_correo.sql` con psql y se registraron en `supabase_migrations.schema_migrations`.
  - Verificado: `ng build` OK, `ng test` **14/14** (spec nuevo de estadísticas), suite de seguridad **11/11** (`npm test`, Supabase local), prueba manual del `/mapa` con 3 hábitos (rachas 6/0/2 e inversiones correctas) y de los endpoints existentes (`generales`, `habito/:id`, `dashboard`).
  - **Siguiente paso acordado**: limpieza de código no usado en frontend y backend (candidatos: `GET /api/estadisticas/habito/:id` sin consumidor, `nodemailer`/`resend`/`bcryptjs` sin usar, `obtenerDeHabito` en el servicio frontend, `Docs/plan-frontend.md` desactualizado en secciones 1-3, etc.).

### 2026-08-26
- **Verificación de correo electrónico + Avisos de eventos**:
  - **Backend — Servicio de correo**: nuevo `backend/src/services/correo.service.js` con `nodemailer` (Gmail SMTP). Funciones: `enviarCorreo()`, `enviarVerificacion()` (HTML con botón de verificación + link), `enviarAvisoEvento()` (recordatorio de evento con fecha/descripción/duración).
  - **Backend — Verificación de correo**:
    - `auth.service.js`: `registrarUsuario()` ahora crea usuario con `email_verificado: FALSE`, genera token (UUID de 32 bytes), guarda en `tokens_verificacion` (con expiración 24h), y envía correo de verificación. `verificarEmail()` valida token (inválido/usado/expirado), marca `email_verificado: TRUE`.
    - `loginUsuario()` ahora verifica `email_verificado` antes de generar JWT; si es `FALSE`, retorna 403 `"Debes verificar tu correo electrónico"`.
    - `auth.routes.js`: nueva ruta `GET /api/auth/verificar-email/:token`.
    - `auth.validation.js`: teléfono ahora es opcional en registro.
  - **Backend — Scheduler de recordatorios**: nuevo `backend/src/jobs/recordatorios.job.js` con `node-cron` (cada 5 minutos). Busca recordatorios pendientes (`recordatorios_evento` donde `fecha_recordatorio` entre ahora y +5min, `enviado = FALSE`, usuario con `email_verificado = TRUE`), envía correos y marca como enviados. Iniciado automáticamente en `server.js`.
  - **Migración**: `supabase/migrations/20260826000000_verificacion_correo.sql` — agrega `email_verificado` (BOOLEAN DEFAULT FALSE) a `usuarios`, crea tabla `tokens_verificacion` (id, usuario FK, token UNIQUE, expiracion, usado, created_at), quita NOT NULL de `telefono`.
  - **Frontend — Verificar correo**: nuevo componente `auth/verificar-correo/` con 3 estados: verificando (spinner), éxito (icono verde + "Ir a Iniciar Sesión"), error (icono rojo + mensaje + "Volver al Login"). Ruta pública `/verificar-correo/:token`.
  - **Frontend — Auth**: `auth.service.ts` agrega método `verificarCorreo(token)`. `RegistroPayload` ahora tiene `telefono` opcional. `autenticacion.ts`: registro muestra "Revisa tu correo para verificar tu cuenta" (ya no redirige a login), teléfono opcional (sin `Validators.required`). `autenticacion.html`: login muestra "Correo/Usuario" (sin teléfono).
  - **Tests de seguridad actualizados**: `scripts/pruebas-seguridad.js` ahora verifica email después de cada registro (query directo a BD + llamada a `GET /api/auth/verificar-email/:token`). Nuevo test "login bloqueado sin verificar correo" (403 sin verificar, 200 después). Nuevo test "verificación de email: token inválido, ya usado". Quitado test de teléfono duplicado (ya no es obligatorio). Conexión a BD para queries de token. **10 tests** (antes 9).
  - `nodemailer` y `node-cron` instalados en backend. Variables de entorno: `SMTP_HOST/PORT/USER/PASS/FROM`, `FRONTEND_URL`.
  - Verificado: `ng build` OK, `ng test` 13/13 OK, `node --check server.js` OK. Tests de seguridad requieren `supabase start` (BD local).

### 2026-08-17
- **Hardening de seguridad (preparación para deploy)**:
  - Backend: `helmet()`, CORS allowlist desde `CORS_ORIGIN`, `express-rate-limit` en login (10 fallos/15 min, no cuenta éxitos) y registro (50/15 min), `GET /health`, error handler JSON genérico (`enviarError`, oculta detalles de `pg`/stack en producción) en los 10 controllers, `validarId` en todas las rutas con `:id`, y fail-fast en `server.js` si faltan `JWT_SECRET`/`DB_*`. `nodemon` movido a `devDependencies`.
  - Fix real encontrado por la suite: `GET /api/notas/por-fecha` con fecha inválida daba 500 con detalle de pg → ahora valida `YYYY-MM-DD` y responde 400.
  - **Suite de pruebas de seguridad** `backend/scripts/pruebas-seguridad.js` (`node --test`): health/headers, validación de registro, login sin revelar existencia, token inválido/manipulado/vencido, batería de SQLi sin fuga de errores, validación de ids, IDOR (usuario A no accede a recursos de B: hábito/nota/evento/pomodoro/estadísticas → 404), XSS almacenado (el backend devuelve el payload tal cual; el render seguro lo garantiza Angular) y rate limit (429). Se corre con `npm test` desde `backend`: levanta su propio servidor en el puerto 3100 y lo cierra. **9/9 pass**.
  - Frontend: `environment.prod.ts` con `apiUrl` placeholder de Render + `fileReplacements` en `angular.json` (production), y `vercel.json` con rewrites SPA. **Pantalla 404** (`principales/no-encontrado`, ruta `**` en vez de redirect).
  - `npm audit`: backend **0 vulnerabilidades**; frontend 11 hallazgos en `undici`/`esbuild` (solo tooling de build de Angular 21, no llegan al bundle; fix real exige Angular 22).
  - Verificado: suite 9/9, `ng build` OK, `ng test` 12/12.

### 2026-08-15
- **Frontend — Sección 3 del plan completada** (ver `Docs/plan-frontend.md`):
  - **3.1 Perfil**: página completa con avatar grande en círculo (foto, avatar del catálogo `av-N.png` o iniciales), 3 tarjetas (Información con "Cambiar datos", Autenticación con "Cambiar contraseña", Administración con "Eliminar cuenta") y botón "Cerrar sesión" al pie. Modales: editar datos (nombre/apellidos/fecha nacimiento/país + selector de avatares con `GET /api/avatares` → `PUT /api/usuario/editar_perfil`), cambiar contraseña (`PUT /api/usuario/cambiar_password` con validación de actual), confirmación de eliminar cuenta (`DELETE /api/usuario/`) y confirmación de cerrar sesión. `usuarios.service` + `avatares.service` (ya existían). El header ahora muestra el avatar del usuario si tiene uno (`/assets/avatares/av-N.png`).
  - **3.2 Gráficas Chart.js**: instalado `chart.js`. En el dashboard, sección "Progreso" con línea semanal (% de completados por día de los últimos 7 días agrupado desde `GET /api/bitacora?periodo=semana`) y doughnut mensual (completados vs no completados desde `GET /api/estadisticas`). Se dibujan con `viewChild` + `effect()` (compatible zoneless): el effect se dispara cuando el `<canvas>` aparece y/o los datos cambian.
  - **Fix fecha `date` en perfil**: `pg` serializa columnas `date` como ISO con hora (`2000-05-10T06:00:00.000Z`), y `new Date()` en el navegador (UTC-7) la corre un día. `formatearFecha`/`aYyyyMmDd` usan la parte `YYYY-MM-DD` (mismo patrón que notas).
  - Verificado: `PUT editar_perfil` (avatar+fecha+pais) y `PUT cambiar_password` (401 con contraseña incorrecta) contra Supabase local. `ng build` OK, `ng test` 12/12 OK.
- **Pomodoro — temporizador congelado (mostraba 24:59 y no avanzaba)**: Angular 21 usa change detection **zoneless por defecto** (sin `provideZoneChangeDetection`); en ese modo solo disparan CD los signals, `markForCheck`, listeners, etc. El temporizador mutaba **propiedades planas** (`tiempoRestante`, `fase`, `corriendo`, `sesionActiva`…) dentro de `setInterval`, que nunca programa CD → la vista se congelaba. Solución: convertir todo el estado del temporizador a **signals** (`sesionActiva`, `fase`, `corriendo`, `tiempoRestante`, `cicloActual`, `ciclosCompletados`, `minutosRealizados`, `habitoBloqueado`), consistente con el resto del app. Verificado backend `POST /api/pomodoro` OK. Build y tests OK.
- **Eventos — modal de edición quedaba detrás del de detalle**: al pulsar "Editar" desde el modal de detalles, `abrirEditar` abría el formulario sin cerrar el detalle, y al estar el overlay del detalle después en el DOM, quedaba por encima (el formulario se veía "debajo"). Solución: `abrirEditar` ahora cierra primero el detalle (`cerrarDetalles()`) antes de abrir el formulario. Build y tests OK.
- **Eventos — calendario de 24 horas**: la franja visible era 8:00–22:00, así que eventos nocturnos (p.ej. Gimnasio a las 22:35) quedaban fuera y se ocultaban. Ahora `HORA_INICIO=0`/`HORA_FIN=24`, el grid se envuelve en `.contenedor-calendario` (overflow auto, `max-height: 70vh`) para hacer scroll vertical sobre las 24 h, y las etiquetas de hora se rellenan a 2 dígitos (`00:00`). El evento de las 22:35 ahora se posiciona en su hora real (top ~94%). Build y tests OK.
- **Eventos — eventos fuera de la franja visible (8:00–22:00)**: un evento que toca un día pero queda totalmente fuera de las horas visibles (p.ej. miércoles 19 a las 22:35) era descartado por `bloqueDelDia` (no aparecía en el calendario aunque sí en "Próximos eventos", que no revisa el rango horario). Solución: si el evento toca el día pero no hay solapamiento con la franja visible, se muestra como un indicador pegado al borde (4% de alto; arriba si empieza antes de las 8:00, abajo si termina después de las 22:00). Eliminado el `return null` previo. Verificado con el evento "Gimnasio" de alberto (2026-08-20T05:35Z = mié 19 22:35 local). Build y tests OK.
- **Eventos — fix de eventos que no aparecían en el día correcto + rango de fechas de la semana**: el backend devuelve `fecha_inicio`/`fecha_fin` en UTC ISO (`2026-08-19T16:00:00.000Z`), así que el filtro `fecha_inicio.startsWith(fechaLocal)` fallaba para eventos de tarde/noche (la parte de fecha UTC se corría al día siguiente y el evento no se reflejaba). Solución: comparar por fecha local con `mismoDiaCalendario()` (convierte a `Date` local). También `abrirEditar` ahora deriva fecha/hora de la `Date` local (antes usaba `slice` sobre el string UTC). El botón "Hoy (semana N)" ahora muestra el rango de fechas de la semana visible (`rangoSemana()`, p.ej. `17 ago – 23 ago 2026`); se eliminó `semanas()`. Build y tests OK.
- **Notas UI — botón de guardar oculto al ver nota pasada**: al abrir una nota histórica (con X para cerrar) ya no se muestra "Crear/Guardar nota del día" para evitar confusión; el botón vuelve al cerrar (`notas.html`).
- **Fix Notas backend — el `PUT /api/notas/:id` siempre daba 403**: `editarNota` comparaba `nota.fecha` (objeto `Date` de pg) contra `fechaHoy()` (string `YYYY-MM-DD`) → `Date !== string` era siempre verdadero, así que ni siquiera hoy se podía editar la nota del día. Solución: helper `fechaCorta()` que normaliza a `YYYY-MM-DD` antes de comparar (`backend/src/modules/notas/notas.service.js`). Verificado: PUT de la nota de hoy → 200; PUT de una nota de ayer → 403 correcto.
- **Fix Notas — la nota del día no se recargaba**: `pg` devuelve las columnas `date` como objeto `Date`, y JSON las serializa como ISO con hora (`"2026-08-15T00:00:00.000Z"`), no como `"2026-08-15"`. Por eso la comparación `n.fecha === fechaHoy` fallaba: la nota de hoy quedaba vacía al recargar y aparecía en el historial (y al guardar otra se sobreescribía por el upsert). Solución: normalizar la fecha a `YYYY-MM-DD` (`slice(0,10)`) en `notas.service.ts` (obtener, por-fecha, crear, editar). Build y tests OK.

### 2026-08-15
- **Frontend — Sección 2 del plan completada** (ver `Docs/plan-frontend.md`):
  - **2.1 Pomodoro**: `pomodoro.service.ts` (crear/avanzar/finalizar/eliminar); temporizador real con ciclos 25 min trabajo / 5 min descanso, círculo de progreso (conic-gradient), input de minutos, hábito de tiempo opcional (select + `?habito=` desde el dashboard), indicador ciclo N/total, reporte de progreso al backend y `finalizar:true` al completar (marca el hábito COMPLETADO), historial con retomar/eliminar.
  - **2.2 Eventos**: `eventos.service.ts` con CRUD completo + `avisos`; calendario semanal manual (7 columnas × horas 8:00–22:00) con bloques posicionados por hora, hoy resaltado, navegación con chevrons y botón "Hoy (semana N)"; lista lateral de próximos eventos; modales crear/editar (título, descripción, fecha+hora+duración, paleta de colores, avisos dinámicos datetime-local), detalles y confirmación de eliminación.
  - **2.3 Notas**: `notas.service.ts` (listar, por-fecha, upsert, PUT); panel izquierdo nota del día (textarea + "Crear/Guardar nota del día") y panel derecho historial (tarjetas `Nota — dd/mm/yyyy` + preview); clic en nota histórica la muestra con botón X y al cerrar vuelve a la nota del día.
  - **Avatares placeholder**: generados `public/assets/avatares/av-1.png`…`av-6.png` (círculos de color, Python puro).
  - Verificado: `ng build` OK, `ng test` 12/12 OK.
- Pendiente: Sección 3 (Perfil con edición/cambio de contraseña/eliminar cuenta, Gráficas Chart.js, pulido).

### 2026-08-14
- **Dashboard: checkboxes bloqueados tras marcarse**: los hábitos tipo checkbox (Normal → COMPLETADO, Evitado → EVITADO) quedan deshabilitados una vez marcados (`bloqueado()` en `dashboard.ts`, `[disabled]` + `marcado()` en `dashboard.html`). También se corrige que el checkbox de Evitado se muestre marcado al estar EVITADO. Build y tests OK.
- **Fix `inconsistent types deduced for parameter $3` en `POST /api/bitacora`**:
  - El error salía al marcar un hábito Normal (checkbox) o subir el conteo de un Repetición. PostgreSQL deducía dos tipos para `$3` (estado): el enum `estado_registro_habito` por la columna del INSERT y `text` por la comparación `$3 = 'COMPLETADO'`.
  - Solución: cast explícito `$3::public.estado_registro_habito` en VALUES y `$3::text` en la comparación (`backend/src/modules/bitacora/bitacora.service.js`). Pomodoro ya usa literal, no le afecta.
  - Verificado contra Supabase local: Normal on/uncheck y Repetición incremento → PARCIAL / hasta meta → COMPLETADO.
  - Nota: el backend corría con `node server.js` (no nodemon), por lo que los cambios en JS requieren reiniciar el proceso a mano.

### 2026-08-14
- **Frontend — Sección 1 del plan completada** (ver `Docs/plan-frontend.md`):
  - **1.1 Saludo arreglado**: `cargarPerfil()` se ejecuta tras el login (autenticacion) y en el dashboard si la signal `usuario` está vacía.
  - **1.2 Layout principal**: `layout-principal` con `header` (logo + perfil, hamburguesa en móvil) y `sidebar` (5 enlaces con `routerLinkActive`, overlay móvil). Rutas hijas lazy bajo `authGuard` en `app.routes.ts` (`dashboard`, `habitos`, `notas`, `eventos`, `pomodoro`, `perfil`); `''` redirige a `dashboard`. `ui.service.ts` controla la sidebar móvil. Header ocupa todo el ancho sobre el sidebar (`.app-shell` columna: header + `.cuerpo` con sidebar + contenido); en móvil el sidebar se oculta y aparece como overlay bajo el header.
  - **Navegación instantánea**: `provideRouter(routes, withPreloading(PreloadAllModules))` precarga los chunks lazy; evita la demora/flash de la primera carga al navegar entre secciones.
  - **Fix change detection**: el proyecto se generó zoneless (sin zone.js) y no había polyfills; las respuestas HTTP actualizaban el estado pero no disparaban el cambio de vista (pantallas "Cargando" hasta interactuar). Se instaló `zone.js` y se agregó a `polyfills` en `angular.json`. Requiere reiniciar `ng serve`.
  - **1.3 Dashboard con datos reales**: servicios `dashboard`, `bitacora`, `habitos`, `eventos`, `estadisticas`; grid de stats (racha, completados, pendientes, cumplimiento), hábitos de hoy por tipo (checkbox para normal/evitado, contador + incremento para repetición, botón pomodoro para tiempo), eventos próximos, estado vacío con botón a hábitos, y modal de detalles compartido.
  - **1.4 Módulo Hábitos**: CRUD completo (`GET /api/habito`, `/tipos`, POST/PUT/DELETE); lista con borde derecho verde/rojo; modales crear/editar (form dinámico por tipo y frecuencia con días semanales o día del mes), detalles y confirmación de eliminación.
  - **Estilos globales** en `styles.css`: `.boton-secundario`, `.boton-peligro`, `.boton-icono`, `.tarjeta`, `.overlay`, `.modal`, mensajes.
  - Páginas placeholder para notas/eventos/pomodoro/perfil (secciones 2 y 3).
  - Verificado: `ng build` OK, `ng test` 12/12 OK (specs nuevos de header, layout, habitos, modal y dashboard con mocks).
- Pendiente: Sección 2 (Pomodoro, Eventos, Notas) y Sección 3 (Perfil, Gráficas Chart.js, pulido).

### 2026-08-14
- **Entorno local activado**: `backend/.env` creado apuntando a Supabase local (`127.0.0.1:54322`, user/pass `postgres`, `DB_SSL=false`). `.env.example` actualizado con ambas opciones (local/remota comentada).
- **Supabase local funcionando**: levantado con `supabase start` (Docker Desktop). Creado `supabase/seed.sql` (vacío, los catálogos los inserta la migración de reconciliación). Reset de la BD local con `supabase db reset` para aplicar ambas migraciones.
- **Verificado contra BD local**: esquema completo (usuarios con `contraseña`/`pais`, 4 `tipos_habitos`, 6 `avatares`).
- **Backend probado en local (servidor en puerto 3000)**:
  - `POST /api/auth/register` → crea usuario correctamente.
  - `POST /api/auth/login` → devuelve JWT.
  - `GET /api/usuario/perfil`, `GET /api/habito/tipos`, `GET /api/dashboard`, `POST /api/notas` → OK con token.
  - Nota: la contraseña con `ñ` no pasa la validación del backend (regex solo `A-Za-z`); usar caracteres ASCII.
- **Frontend: infraestructura + login/registro funcionales**:
  - `environment.ts` con `apiUrl` (`http://localhost:3000/api`).
  - `core/servicios/api.service.ts` (wrapper HttpClient), `core/interceptores/token.interceptor.ts` (Bearer token), `core/servicios/auth.service.ts` (login/registro/perfil, token en localStorage con signals), `core/guardias/auth.guard.ts`.
  - `app.config.ts`: `provideHttpClient(withInterceptors([tokenInterceptor]))`. Rutas con `loadComponent` (lazy).
  - `Autenticacion`: formularios Reactivos con validaciones iguales al backend (incl. regex de contraseña), mensajes de error/éxito, redirige a `/dashboard` al loguearse.
  - Backend: agregado `cors()` (frontend en 4200 → backend en 3000).
  - Dashboard: saluda con el nombre real del usuario (signal del auth service).
  - Verificado: `ng build` OK, `ng test` 5/5 OK, servidor dev en 4200 responde.
- Pendiente: continuar plan frontend (F2 layout/header/sidebar, F4 dashboard con datos reales, F5 hábitos, etc.).

### 2026-08-13
- Revisión de `Docs/ideas-por-modulo.md` y `Docs/pantallas-pensadas.md`, y del esquema remoto en `supabase/migrations/20260813141352_remote_schema.sql`.
- Decidido: mantener autenticación backend con bcrypt + JWT (no Supabase Auth), frontend → backend Express → Supabase, y arrancar por el backend.
- **Migración nueva** `supabase/migrations/20260813220000_backend_reconciliacion.sql`: agrega `usuarios.contraseña` y `usuarios.pais`, y seed de `tipos_habitos` (Normal, Tiempo, Repeticion, Evitado) y `avatares`.
- **Conexión**: `backend/.env.example` creado (pooler Supabase), `db.js` con `ssl` condicional (`DB_SSL=true`).
- **Backend migrado al esquema nuevo de Supabase**:
  - `auth`: registro usa estado `ACTIVO` (enum).
  - `usuarios`: perfil completa (fecha_nacimiento, avatar, pais), nuevo `PUT /api/usuario/cambiar_password`.
  - `habitos`: maneja `habito_dias` (SEMANAL) y `dia_del_mes` (MENSUAL); devuelve `dias` y tipo; nuevo `GET /api/habito/tipos`.
  - `bitacora`: upsert `ON CONFLICT (habito, fecha)` con enum de 5 estados y lógica por tipo (Normal→COMPLETADO, Repeticion→suma/COMPLETADO cuando llega a meta, Evitado→RECAIDA, Tiempo→PARCIAL/COMPLETADO).
  - `dashboard`: estados enum, racha general = días donde TODOS los hábitos (no evitados) están completados, y `habitos_recaida`.
  - `estadisticas`: enum COMPLETADO, racha general con la nueva definición.
  - **`actividades` reemplazado por `eventos`** (servicio/controller/routes nuevos): `eventos` + `recordatorios_evento` (avisos), CRUD completo.
  - `notas`: columnas `fecha`/`contenido`, upsert por `(usuario, fecha)`, `GET /por-fecha`, `PUT /:id` (solo nota del día).
  - **Nuevos módulos**: `pomodoro` (sesiones_pomodoro con ciclos; al completar marca el hábito de tiempo como COMPLETADO) y `avatares` (GET catálogo).
  - `app.js`: monta eventos, pomodoro y avatares; elimina actividades. Eliminados archivos vacíos (`usuarios.services.js`, `auth.middleware.js`).
- Verificación: sintaxis de todos los módulos OK y servidor arranca correctamente en puerto 3000.
- **Pendiente**: crear `backend/.env` real (desde `.env.example` con password de Supabase) y correr `supabase db push`; pruebas de endpoints con BD; luego seguir con el frontend.
