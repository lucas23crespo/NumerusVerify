# NumerusNexos — Análisis de alcance y requisitos

Fuentes analizadas:

- `PRESUPUESTO SUBEVENCIÓN FINAL.xlsx` (3 hojas: Portada, Dashboard, Etapas y Fases (RUP)) — propuesta comercial "NumerusGrant" v2.0, julio 2026.
- 8 mockups HTML únicos enviados por el CEO (los archivos `(1)` de finanzas, sige y proyecciones son byte-idénticos a los originales).

> **Hallazgo principal:** el Excel y los mockups describen **dos productos de tamaño distinto**. El Excel cotiza un *motor de cálculo* de subvenciones (`NumerusGrant`). Los mockups muestran una *plataforma de auditoría y conciliación financiera* (`NumerusNexos`) que contiene ese motor pero le agrega ~6 módulos que no están presupuestados. El detalle está en la sección 4.

---

## 1. Qué dice el presupuesto (línea base contractual)

### Parámetros económicos

| Parámetro | Valor |
|---|---|
| Tarifa | 20.000 CLP/hora |
| Horas efectivas | 35 / semana |
| Retención SII (boleta honorarios) | 15,25% (vigente desde 1-ene-2026) |
| **Horas cotizadas** | **761 h** |
| **Inversión neta** | **15.220.000 CLP** |
| **Monto a facturar (bruto)** | **17.958.702 CLP** |
| Duración | 22 semanas ≈ 5 meses |
| Modalidad | Freelancer full-stack, 1 persona |

### Distribución por etapa (metodología RUP)

| Etapa | Contenido | Horas | Neto CLP | Estado |
|---|---|---:|---:|---|
| 0 — Diseño global | Arquitectura, ER de cálculo, motor de reglas, ER de identidad | 125 | 2.500.000 | Cotizado |
| 1 — Infraestructura GCP | Cloud SQL, GCS, VPC, Secret Manager, esqueletos, CI/CD | **0** | 0 | **Delegado a Numerus** |
| 2 — Sistemas adyacentes | Identidad, Ingesta, Validación, Mantenedor de Factores, Reportería, Orquestación | 468 | 9.360.000 | Cotizado |
| 3 — Motores de cálculo | DatasetBuildingEngine + GrantEngine (Python/Polars) | 168 | 3.360.000 | Cotizado |
| 4 — Frontend + E2E | Consumo de API, dashboard, vista de errores, auditoría | **0** | 0 | **Delegado a Numerus** |
| **Total** | | **761** | **15.220.000** | |

**Horas que fueron puestas en cero por delegación** (existen en las fórmulas `IF(delegado="Sí",0,N)` de la planilla):

- Etapa 1: 115 h (análisis 30 h, implementación 55 h, pruebas 30 h) ≈ 2.300.000 CLP neto
- Etapa 4: 133 h (análisis 20 h, implementación 60 h, pruebas 53 h) ≈ 2.660.000 CLP neto

Si nada se delegara, el proyecto original serían **1.009 h ≈ 20.180.000 CLP neto ≈ 23.811.209 CLP bruto**.

La planilla además deja constancia explícita, en Etapa 1 y Etapa 4, de que "esta propuesta de infraestructura / frontend es solo un ejemplo. Numerus debe proponer y diseñar la topología arquitectónica / el frontend de acuerdo a sus requerimientos y lineamientos".

---

## 2. Arquitectura y modelo de datos definidos en el Excel

### Topología

- **Monolito modular** desplegado en **Cloud Run** (`numerusnexos-core`, servicio HTTP) + **Cloud Run Job** independiente (`numerusnexos-calc-engine`) para los motores.
- **Cloud SQL PostgreSQL**, particionado por `tenant_id`, dimensionado para **hasta 1.200 colegios en el pico trimestral**.
- **GCS** con dos áreas: `raw/` (archivos originales, inmutables) y `datasets/` (snapshots de cálculo), con *lifecycle rules*.
- **VPC + Serverless VPC Access** — Cloud SQL nunca expuesto públicamente.
- **Secret Manager**, **Terraform** para todo el aprovisionamiento, **CI/CD** build → test → deploy a staging.
- Disparo asíncrono del Job vía **Cloud Tasks / Jobs API**. Paralelismo acotado a **30–50 tasks concurrentes**.

### Schemas Postgres nombrados

`normalized` · `rules_versions` · `executions` · `results` · `validation_reports`
Más el dominio de identidad: `Usuario`, `Rol`, `Permiso`, `Sesión`, y `Establecimiento/Sostenedor` como **tenant**.

### Servicios (Etapa 2)

| Servicio | Horas | Función |
|---|---:|---|
| Identidad | 60 | Usuarios, roles, permisos, emisión/validación JWT, resolución de tenant |
| Ingesta | 70 | Tres fuentes (manual, API propia, SIGE) convergiendo a `raw/` y a normalización |
| Validación / Normalización | 90 | **Bloqueo estricto**, `ValidationReport`, corrección de filas puntuales sin resubir el archivo |
| Mantenedor de Factores | 18 | CRUD **append-only** de USE, SEP y vigencias — nunca sobrescribe un valor ya usado |
| Reportería | 40 | Servicios de reporte que consume el frontend |
| Orquestación | 40 | `CalculationExecution` + disparo asíncrono del Job |

### Motores (Etapa 3)

- **DatasetBuildingEngine** (50 h) — lee Postgres, construye snapshot **Parquet + hash**. El snapshot es inmutable: garantiza que el cálculo no cambie aunque los datos originales sigan actualizándose.
- **GrantEngine** (90 h) — cadena de reglas en orden: asistencia → subvención base → SEP → factores **USE Art. 9 + Art. 7** → `calculated_amount`.

### Reglas de negocio duras (no negociables, vienen del Excel)

1. **Bloqueo estricto**: cero tolerancia a errores. No se puede iniciar un cálculo con errores de validación pendientes, sin excepciones.
2. **Versionado temporal de vigencias**: cada cálculo debe ser reproducible y auditable en cualquier período histórico.
3. **Trazabilidad de origen del dato**: cada valor registra si llegó tal cual (`fuente_original`) o fue `corregido_manualmente`.
4. **Estados de ejecución**: `PENDING` → `PENDING_VALIDATION` → `COMPLETED` / `FAILED`. Se distingue explícitamente *error de datos* de *falla real del sistema*.
5. **Sin veredicto automático**: el sistema muestra `calculated_amount` junto a `official_amount` y **deja la decisión de reclamar en manos del colegio**. El motor calcula lo que corresponde; no decide si el Estado pagó mal.
6. **Aislamiento por tenant**: un colegio no puede acceder a datos de otro — validado a nivel de JWT *y* de IAM de infraestructura.

---

## 3. Qué muestran los mockups (inventario funcional)

Sistema de navegación común a las 8 pantallas:

```
Panel        → Home · Auditorías · Discrepancias · Proyecciones
Subvenciones → SEP · PIE · FICOM · Carga de asistencia
Sistema      → Colegios · Reportes · Configuración
Configuración→ General · Notificaciones · Usuarios y roles · Integraciones · Seguridad · Facturación
```

Escala mostrada: **850 colegios**, 847 auditados, montos en **UF**.

### 3.1 Home
KPIs (colegios auditados 847/850, monto conciliado 184,3K UF, discrepancias abiertas 12 → 3 críticas + 9 en revisión, tasa de conciliación 99,4% vs meta 99,0%), toggle Semana/Mes/Año, serie temporal de 6 meses por tipo de subvención (SEP/PIE/FICOM), donut de estado (conciliado 78% / en revisión 15% / discrepancia 7%), tabla de últimas auditorías por RBD, feed de actividad reciente.

### 3.2 Carga de asistencia
Dropzone drag & drop (máx. 50 MB, `.xlsx` / `.csv` / `.xml` SIGE), cola de archivos con progreso y estado, tabla de resultado de validación por RBD (días registrados 21/21, asistencia promedio, estado: Válido / Días faltantes / RBD no coincide), resumen numérico (247 procesados, 241 válidos, 5 advertencias, 1 error) y un **stepper de pipeline**: archivo recibido → formato verificado → validando RBD contra padrón MINEDUC → cálculo de factores SEP/PIE/FICOM → conciliación con liquidación.

### 3.3 Proyecciones
Horizonte trimestre/semestre/año, **escenarios** (base / asistencia −5% / asistencia −10%), proyección Dic 2026 = 212,8K UF (+15,4%), **confianza del modelo 91%** basado en 11 meses de datos, riesgo por asistencia (3 colegios bajo umbral SEP), gráfico histórico + proyección con banda de escenario, tabla por tipo de subvención con tendencia, y panel de **supuestos del modelo** (asistencia proyectada 91,2%, reajuste USE estimado +3,1%, matrícula nueva +420 alumnos, última actualización de factores).

### 3.4 Reportes avanzados
Constructor: 5 tipos de reporte (**Voucher contable** — marcado "★ más pedido" —, Conciliación, Discrepancias, Por subvención, Auditoría completa), filtros (estado del voucher, período, subvenciones a incluir, colegios: todos / por región / selección manual), formato PDF / Excel / CSV con membrete Numerus y firma digital opcional.
**Vista previa de voucher contable** con número de propuesta (`VC-2026-07-0842`), glosa, fecha de asiento, origen, líneas debe/haber contra plan de cuentas, validación de cuadratura, y botón **"Enviar a contabilización"** hacia Numerus Finanzas.
Historial de exportaciones (retención 90 días) y **reportes programados** por correo (mensual, semanal, trimestral).

### 3.5 Integración SIGE (MINEDUC)
Validación automática de órdenes de pago cruzando **matrícula y asistencia oficial**. Credenciales por **certificado digital institucional** con vencimiento (dic 2026) y flujo de renovación. Reglas de validación conmutables (matrícula vigente por RBD, promedio de asistencia mensual, factor de prioridad SEP) + **tolerancia de diferencia en UF** antes de marcar discrepancia. Tabla de órdenes de pago con monto SIGE vs monto calculado y estados (Validado / Diferencia 0,24 UF / Matrícula no coincide). Historial de consultas al servicio web.

### 3.6 Integración Elev Educación (Grupo Numerus)
Sincronización de asistencia diaria de alumnos hacia el **motor de promedios**. Configuración del motor: ventana de cálculo (mes calendario / días hábiles / personalizado), excluir feriados y suspensiones usando el calendario escolar oficial, **justificativos médicos** que suman como asistencia, **umbral mínimo de días registrados** para considerar válido un promedio, y recálculo automático al llegar datos nuevos. Tabla de promedios calculados con estados (Calculado / Bajo el umbral mínimo / Sin datos en Elev).
Nota del propio mockup: la asistencia de *trabajadores* (RRHH) va por **Zentime**, no por esta integración.

### 3.7 Integración Numerus Finanzas
Toggle de **entorno Producción / QA** con datos independientes. Selección de qué se sincroniza (liquidaciones SEP/PIE/FICOM/regular, conciliaciones aprobadas → asiento contable automático, discrepancias resueltas → notas de ajuste al libro mayor). Frecuencia tiempo real / cada hora / diaria. **Mapeo con plan de cuentas NIIF para PYMES** (origen NumerusNexos → cuenta contable → tipo de flujo), con detección de orígenes "sin mapear".

### 3.8 Notificaciones
Canales (correo, in-app, SMS solo para críticas, resumen diario 08:00) y **matriz evento × canal** por severidad: discrepancia crítica, requiere revisión, conciliación completada, nueva sincronización MINEDUC. Agrupación configurable (inmediato / cada hora / diario) con la regla de que las críticas nunca se agrupan.

### 3.9 Seguridad
**2FA obligatorio** para roles Administrador y Auditor, método TOTP / SMS / correo. Expiración de sesión por inactividad (30 min / 2 h / 8 h). **Restricción por IP** a la red corporativa. Gestión de **sesiones activas** por dispositivo con cierre remoto. **Registro de accesos** exportable con eventos de login, intentos no verificados y cambios de contraseña.

---

## 4. Brecha entre el presupuesto y los mockups

Esto es lo que hay que resolver antes de escribir código.

| # | Funcionalidad en los mockups | ¿Está en el Excel? | Impacto |
|---|---|---|---|
| 1 | **PIE, FICOM y subvención regular** | No — el Excel solo cubre USE Art. 9 + Art. 7 y SEP | Alto. Cada subvención es una cadena de reglas legales nueva en el GrantEngine + su catálogo de fórmulas |
| 2 | **Módulo de Auditorías y Discrepancias** (conciliar, estados, "27 colegios conciliados automáticamente") | No, y **contradice** la regla "sin veredicto automático" | Alto. Es un flujo de trabajo completo, no una pantalla |
| 3 | **Proyecciones** (modelo v2.3, escenarios, confianza 91%, supuestos) | No aparece en ninguna etapa | Alto. Módulo estadístico/predictivo completo |
| 4 | **Voucher contable + plan de cuentas NIIF PYMES** | No | Alto. Dominio contable con reglas de cuadratura |
| 5 | **Integración Elev Educación** + motor de promedios configurable | No | Medio-alto. El Excel asume promedios como dato de entrada, no como motor parametrizable |
| 6 | **Integración Numerus Finanzas** + entornos Prod/QA | No | Medio-alto |
| 7 | **Notificaciones** (3 canales, matriz por severidad, digest) | No | Medio |
| 8 | **Seguridad avanzada** (2FA, sesiones activas, restricción IP, log exportable) | Parcial — solo JWT/roles/tenant | Medio |
| 9 | **Reportes programados** y exportación PDF con firma digital | Parcial — "Módulo Reportería 40 h" genérico | Medio |
| 10 | **UF como moneda de presentación** | No — el Excel razona todo en CLP | Bajo-medio. Requiere serie UF y política de fecha de conversión |
| 11 | **Facturación** (tab de configuración, modelo SaaS) | No | Por definir |
| 12 | **Todo el frontend** | Etapa 4 = 0 h, delegada a Numerus | **Crítico** — los 8 mockups *son* frontend |

**La contradicción que hay que zanjar (punto 2):** el Excel dice literalmente que el dashboard muestra `calculated_amount` junto a `official_amount` *"sin veredicto automático del sistema"*, dejando la decisión de reclamar al colegio. Los mockups muestran conciliación automática, un estado "Discrepancia" asignado por el sistema y tolerancias configurables en UF que disparan ese estado. Son dos posturas distintas frente a la responsabilidad legal del producto. Recomendación: mantener el principio del Excel y **reencuadrar** — el sistema no dictamina, **clasifica** (dentro/fuera de tolerancia) y **evidencia**; la aprobación de una conciliación siempre la firma un humano con rol Auditor, y eso queda en el log.

---

## 5. Lo que hace falta para construirlo

### 5.1 Insumos que hay que conseguir antes de la Etapa 0

1. **Catálogo de fórmulas legales vigentes** — USE Art. 9 y Art. 7, SEP por tramo y clasificación, y ahora también **PIE, FICOM y subvención regular**. Con fuente oficial, fecha de vigencia y reajustes históricos. Esta es la "fuente de verdad legal" que el motor ejecuta; sin esto no hay producto. En el Excel esta actividad está delegada a Numerus con 0 h.
2. **Muestras reales de archivos**: asistencia mensual MINEDUC (.xlsx/.csv/.xml SIGE), órdenes de pago, liquidaciones. Con casos sucios reales, no ejemplos limpios.
3. **Documentación del servicio web SIGE** y el procedimiento de certificado digital institucional.
4. **Contrato de API de Elev Educación** y de **Numerus Finanzas**, incluidos ambientes Prod y QA.
5. **Plan de cuentas NIIF para PYMES** de Numerus, con las cuentas 4.1.02 / 4.1.03 / 4.1.04 / 5.3.01 / 1.1.05 que aparecen en el mockup confirmadas.
6. **Padrón MINEDUC de RBD** para validar contra él.
7. Definición de **quién es el tenant**: ¿el sostenedor o el establecimiento? El Excel dice "Establecimiento/Sostenedor" — un sostenedor con 12 colegios cambia el modelo de permisos por completo.
8. Calendario escolar oficial (feriados y suspensiones) y regla legal de justificativos médicos.

### 5.2 Decisiones de arquitectura pendientes

| Decisión | Opciones | Nota |
|---|---|---|
| Lenguaje del core | Java/Spring Boot · NestJS · Go | El Excel no lo fija. Los motores sí: Python + Polars |
| Frontend | Next.js (App Router) + TypeScript | Los mockups son CSS/SVG a mano; hay que llevarlos a componentes reales |
| Gráficos | Recharts · visx · ECharts | Los mockups tienen SVG estático; Proyecciones necesita gráficos reales con bandas de escenario |
| Estado del cálculo en el front | Polling (lo que dice el Excel) · SSE · WebSocket | Con 30–50 jobs concurrentes y cientos de colegios consultando, polling escala mal. SSE es la mejora barata |
| Aislamiento de tenant | Solo JWT · JWT + **Row-Level Security** en Postgres | Recomiendo RLS como defensa en profundidad: un bug de query no filtra datos de otro colegio |
| Multi-tenant en la BD | Particionado por `tenant_id` (Excel) · schema por tenant | Ya está decidido: particionado |

### 5.3 Cumplimiento y riesgo legal

El producto procesa **datos personales de menores de edad** (asistencia individual) y **clasificación socioeconómica** (alumnos prioritarios/preferentes SEP) — esto último es dato sensible. La Ley 21.719 de protección de datos personales entra en régimen en Chile y crea una agencia con potestad sancionatoria; el mockup de Elev la cita, aunque la usa en un contexto distinto (justificativos médicos). **Hay que verificar con asesoría legal** el régimen exacto aplicable y su fecha de entrada en vigencia, y desde el diseño incorporar: minimización de datos, base de licitud, retención con borrado efectivo, cifrado en reposo, registro de accesos a datos personales y procedimiento ante solicitudes de titulares. Es más barato ahora que después.

---

## 6. Cómo hacerlo mejor que el mockup

El mockup es una buena maqueta visual, pero muestra solo el camino feliz y trata el producto como un tablero de indicadores. El valor real de una herramienta de auditoría no está en el número: está en **poder defender el número**. Propuestas, ordenadas por impacto:

1. **Trazabilidad del cálculo ("¿por qué este monto?")** — la funcionalidad ausente más importante. Cada `calculated_amount` debe abrirse a la cadena de reglas que lo produjo: qué factor, qué versión de vigencia, qué valor de entrada, qué operación, en qué orden. Hoy el mockup muestra `1.284,50` y nada más. Un auditor no puede reclamar con eso. Y la arquitectura ya lo permite: el snapshot Parquet con hash y las `rules_versions` append-only están precisamente para esto — solo falta exponerlo.
2. **Time-travel y diff de ejecuciones** — reejecutar cualquier período histórico con sus factores exactos, y comparar dos ejecuciones lado a lado mostrando qué cambió y por qué. Es la prueba viva de la reproducibilidad que el Excel promete.
3. **Simulador "qué pasaría si"** — cambiar un factor o un supuesto y ver el impacto en toda la cartera sin comprometer nada. Esto además **implementa el módulo de Proyecciones casi gratis**: los escenarios −5% / −10% del mockup son un caso particular del simulador, y evita construir un modelo predictivo separado con "91% de confianza" que hoy nadie sabe cómo se calcula.
4. **Flujo de discrepancia de verdad** — hoy son etiquetas de color. Necesita: asignación a responsable, estados, SLA, comentarios, adjuntos de evidencia, resolución con motivo, y — el cierre natural del producto — **generar el paquete de reclamo** a MINEDUC con toda la evidencia ya armada. Ahí está el ROI que le vendes al colegio.
5. **Frescura de datos real** — el "SYNC EN VIVO" del sidebar es decorativo. Debe ser un indicador por fuente (SIGE, Elev, Finanzas, carga manual) con antigüedad, y un aviso explícito cuando un KPI se está calculando sobre datos rancios. Un dashboard que miente sobre su frescura es peor que no tenerlo.
6. **Ingesta idempotente** — subir dos veces el mismo archivo no debe duplicar nada. Hash del contenido + detección de reprocesamiento, con opción explícita de reemplazar.
7. **Log de auditoría inmutable** — append-only y encadenado por hash. En un producto cuya propuesta de valor es la auditabilidad, un log que se puede editar invalida el producto entero.
8. **Estados vacíos, de carga y de error** — los 8 mockups muestran solo el caso feliz con datos perfectos. Colegio nuevo sin historia, sincronización caída, certificado SIGE vencido, archivo corrupto, cero discrepancias: cada uno necesita su pantalla, y son la mayor parte del trabajo real de frontend.
9. **Vistas guardadas, filtros y acciones masivas** — con 850–1.200 colegios, "Ver todas →" no es navegación. Filtros persistentes por región/sostenedor/estado, vistas guardadas por usuario y acciones en lote.
10. **Accesibilidad y responsive** — los mockups son grillas fijas de escritorio y codifican el estado **solo por color** (puntito + tono). Necesita texto/ícono junto al color, contraste verificado sobre el fondo oscuro translúcido, y al menos tablet para el director que revisa desde una reunión.
11. **Observabilidad del motor** — métricas por ejecución (duración, filas, costo), alerta ante fallas de job y tablero de salud operacional. Con 30–50 jobs concurrentes en el pico trimestral, esto no es opcional.

---

## 7. Recomendación de siguiente paso

1. Zanjar con el CEO la contradicción "conciliación automática vs. sin veredicto automático" (§4, punto 2) — condiciona el modelo de dominio completo.
2. Confirmar el alcance real: los mockups implican al menos **6 módulos no presupuestados** y **todo el frontend**, que hoy está en 0 h. Con la tarifa de la planilla, cerrar la brecha de frontend sola son ~133 h ≈ 2,66 M CLP netos, y los módulos nuevos son bastante más.
3. Conseguir el catálogo de fórmulas legales ampliado a PIE, FICOM y subvención regular. Es el bloqueante duro de la Etapa 0.
4. Recién entonces, congelar la Etapa 0 (arquitectura + ER + especificación del motor) como dice el Excel, y construir sobre eso.
