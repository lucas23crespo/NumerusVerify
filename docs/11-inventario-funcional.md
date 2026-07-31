# NumerusNexos — Inventario funcional por pantalla

Extraído de los 9 mockups HTML (`docs/mockups/`). Este documento dice **qué hace cada
pantalla**, no cómo se ve (eso está en `10-tokens-de-diseno.md`).

Complementa `00-analisis-alcance.md` §3, que resume el inventario; aquí está el detalle
campo por campo, más los estados que el mockup no muestra.

**Convención:** ✅ está en el mockup · ⚠️ está en el mockup pero contradice una regla
inviolable · ❌ falta y hace falta · 🔒 bloqueado por un insumo externo.

---

## 0. Mapa de navegación

Los mockups no son consistentes entre sí. Dos variantes del sidebar:

| Variante | Grupo Panel | Grupo Subvenciones | En qué pantallas |
|---|---|---|---|
| A | Home · Auditorías · Discrepancias | SEP · PIE · FICOM | home, seguridad, notificaciones, integraciones (×3), reportes |
| B | Home · Auditorías · Discrepancias · **Proyecciones** | SEP · PIE · FICOM · **Carga de asistencia** | carga-asistencia, proyecciones |

**La variante B es la buena** — es la única que da destino a las dos pantallas que
existen. Navegación canónica:

```
Panel          Home · Auditorías · Discrepancias · Proyecciones
Subvenciones   SEP · PIE · FICOM · Carga de asistencia
Sistema        Colegios · Reportes · Configuración
```

Sub-nav de Configuración (6 ítems, idéntico en las 5 pantallas de settings):

```
General · Notificaciones · Usuarios y roles · Integraciones · Seguridad · Facturación
```

### Pantallas implicadas que no tienen mockup

De 15 destinos de navegación, **hay mockup de 9**. Faltan 6 y son sustanciales:

| Destino | Estado | Nota |
|---|---|---|
| Auditorías | ❌ sin mockup | Es un módulo completo, no una pantalla |
| Discrepancias | ❌ sin mockup | Flujo de trabajo con estados, asignación, SLA |
| SEP / PIE / FICOM | ❌ sin mockup (×3) | Una vista por subvención |
| Colegios | ❌ sin mockup | Listado de 850–1.200 con filtros |
| Configuración → General | ❌ sin mockup | El sub-nav lo lista primero |
| Configuración → Usuarios y roles | ❌ sin mockup | Depende de la decisión de tenant |
| Configuración → Facturación | ❌ sin mockup | Modelo SaaS sin definir |
| **Detalle de un cálculo ("¿por qué este monto?")** | ❌ sin mockup ni destino | **La pantalla más importante del producto.** Ver §10 |
| Login / 2FA / recuperación | ❌ sin mockup | La pantalla de Seguridad lo asume ya resuelto |

Además, todo el chrome de aplicación falta: no hay menú de usuario, ni selector de
tenant, ni centro de notificaciones in-app (que la pantalla de Notificaciones sí
configura), ni búsqueda global.

---

## 1. Home

**Ruta:** `/` · **Mockup:** `mockups/home.html`

### Elementos

| Elemento | Detalle |
|---|---|
| ✅ Toggle de periodo | Semana · **Mes** · Año |
| ✅ KPI Colegios auditados | `847 / 850`, "99.6% de cobertura activa" + sparkline |
| ✅ KPI Monto conciliado | `184.3K UF`, delta `↑ 4.2%` + sparkline |
| ✅ KPI Discrepancias abiertas | `12`, delta `↓ 12%`, "3 críticas · 9 en revisión" + sparkline |
| ✅ KPI Tasa conciliación | `99.4%`, delta `↑ 0.6pp`, "meta: 99.0%" + sparkline |
| ✅ Serie temporal | 6 meses (Feb–Jul), 3 series SEP/PIE/FICOM, miles de UF |
| ✅ Donut de estado | Conciliados 78% · En revisión 15% · Discrepancia 7%, total 847 |
| ✅ Tabla últimas auditorías | RBD · Colegio · Monto (UF) · Estado. 5 filas + "Ver todas →" |
| ✅ Feed de actividad | 4 eventos con ícono, texto y antigüedad relativa |

### Problemas

- ⚠️ **"27 colegios conciliados automáticamente"** en el feed. Contradice la regla
  inviolable #6 (sin veredicto automático). Reencuadre: el sistema *clasifica* 27
  colegios dentro de tolerancia; la conciliación la **aprueba un humano con rol
  Auditor**. El texto correcto es "27 colegios clasificados dentro de tolerancia —
  pendientes de aprobación".
- ⚠️ El donut mezcla dos ejes distintos: "Conciliado / En revisión" es estado de
  *workflow*, "Discrepancia" es resultado de *clasificación*. Un caso puede estar en
  revisión **y** fuera de tolerancia. Hay que separar los dos ejes o el gráfico miente.
- ❌ La cifra "99.6% de cobertura" no cuadra con `847/850` (= 99.65%) ni con la tasa de
  conciliación 99.4%. Son datos de maqueta; hay que definir cada KPI con su fórmula
  exacta antes de implementarlo.
- ❌ El toggle Semana/Mes/Año no dice qué recorta: ¿la ventana de los KPIs, la del
  gráfico, la de la tabla, o las tres?
- ❌ "SYNC EN VIVO" en el sidebar es decorativo. Debe ser frescura real **por fuente**
  (SIGE, Elev, Finanzas, carga manual) con antigüedad, y avisar cuando un KPI se calcula
  sobre datos rancios.
- ❌ Los deltas (`↑ 4.2%`) no declaran contra qué periodo comparan.
- ❌ "Ver todas →" no es navegación con 850 colegios. Necesita filtros persistentes en
  URL (`nuqs`), vistas guardadas y acciones en lote.

---

## 2. Carga de asistencia

**Ruta:** `/subvenciones/carga-asistencia` · **Mockup:** `mockups/carga-asistencia.html`

### Elementos

| Elemento | Detalle |
|---|---|
| ✅ Tag de periodo | `PERIODO: JUL 2026` |
| ✅ Dropzone | Drag & drop, máx. **50 MB**, formatos `.xlsx` · `.csv` · `.xml` (SIGE) |
| ✅ Cola de archivos | Nombre, tamaño, estado (`COMPLETADO` / `SUBIENDO — 64%`), barra de progreso, badge |
| ✅ Tabla de validación | RBD · Colegio · Días registrados (`21 / 21`) · Asistencia prom. · Estado |
| ✅ Estados de fila | Válido · Días faltantes · RBD no coincide |
| ✅ Resumen lateral | Procesados 247 · Válidos 241 · Advertencias 5 · Errores 1 |
| ✅ Stepper del pipeline | Archivo recibido → Formato verificado → **Validando RBD contra padrón MINEDUC** → Cálculo de factores SEP/PIE/FICOM → Conciliación con liquidación |

### Problemas

- ❌ **No hay acción de "iniciar cálculo".** El stepper avanza solo. La regla inviolable
  #1 (bloqueo estricto) exige una puerta explícita: con 1 error, el botón está
  deshabilitado y dice por qué. Hoy la pantalla no tiene ese botón.
- ❌ **No se puede corregir una fila.** El Excel presupuesta explícitamente "corrección
  de filas puntuales sin resubir el archivo" (Etapa 2, Validación, 90 h). Falta la
  interacción completa: abrir la fila, ver el valor original, corregirlo, dejar registro
  de quién y cuándo (regla #4, trazabilidad del dato).
- ❌ **No hay idempotencia.** Subir dos veces el mismo archivo debe detectarse por hash
  de contenido y ofrecer reemplazo explícito, no duplicar.
- ❌ El resumen no permite filtrar la tabla. "1 error" debería ser un enlace al error.
- ❌ El stepper no distingue *error de datos* de *falla del sistema* (regla de estados).
- 🔒 El formato exacto de los tres archivos no está definido. Hace falta **muestras
  reales, incluyendo casos sucios**.
- 🔒 El padrón MINEDUC de RBD contra el que se valida no está disponible todavía.
- ❌ La cola de archivos no tiene cancelar, reintentar ni reanudar. Uppy + tus lo da,
  pero el mockup no lo contempla.

---

## 3. Proyecciones

**Ruta:** `/proyecciones` · **Mockup:** `mockups/proyecciones.html`

### Elementos

| Elemento | Detalle |
|---|---|
| ✅ Horizonte | Trimestre · **Semestre** · Año |
| ✅ Escenarios | **Base** · Asistencia −5% · Asistencia −10% |
| ✅ KPI Proyección Dic 2026 | `212.8K UF`, `↑ 15.4% vs. actual` |
| ✅ KPI Confianza del modelo | `91%`, "Basado en 11 meses de datos" |
| ✅ KPI Riesgo por asistencia | `3` colegios bajo el umbral SEP |
| ✅ Gráfico histórico + proyección | Divisor vertical, banda de confianza, línea sólida (real) y punteadas (escenarios). Tag `MODELO V2.3` |
| ✅ Tabla por subvención | SEP `98.400 → 112.600 (+14.4%)` · PIE `61.200 → 68.900 (+12.6%)` · FICOM `24.700 → 26.100 (+5.7%)` · **Subv. regular** `2.100 → 1.950 (−7.1%)` |
| ✅ Supuestos del modelo | Asistencia proyectada `91.2%` · Reajuste USE estimado `+3.1%` · Matrícula nueva `+420 alumnos` · Colegios en riesgo `3` · Última actualización de factores `18 jul 2026` |

### Problemas

- ❌ **"Confianza del modelo 91%" y "MODELO V2.3" no corresponden a nada.** No existe
  un modelo. Publicar un número de confianza que nadie sabe calcular, en un producto de
  auditoría, es un pasivo. **Recomendación fuerte: eliminar el KPI de confianza** y
  reencuadrar la pantalla como **simulador determinista**, no como predicción
  estadística.
- ➡️ **El simulador implementa esta pantalla casi gratis.** Los escenarios −5% / −10%
  son un caso particular de "cambiá un supuesto y mirá el impacto". Reusa el
  `GrantEngine` con los mismos factores versionados: es reproducible, explicable y
  auditable, cosa que un modelo de regresión no es. Un escenario guardado es una
  ejecución más, con su snapshot y su cadena de reglas.
- ❌ Los supuestos son de solo lectura. Deben ser **editables** — ese es el simulador.
- ❌ Una proyección no es un cálculo oficial. Debe estar marcada como tal en toda la UI
  y **jamás** poder confundirse con un `calculated_amount` conciliable.
- ❌ "Reajuste USE estimado +3.1%" es un supuesto sobre normativa futura. Necesita
  fuente y advertencia explícita.
- ❌ Aparece **subvención regular**, que no está en el sidebar ni cotizada en el Excel.

---

## 4. Reportes avanzados

**Ruta:** `/reportes` · **Mockup:** `mockups/reportes-avanzados.html`

### Constructor

| Campo | Opciones |
|---|---|
| ✅ Tipo de reporte | **Voucher contable** (★ más pedido) · Conciliación · Discrepancias · Por subvención · Auditoría completa |
| ✅ Estado del voucher | **Solo propuestos** · Aprobados · Todos |
| ✅ Periodo | Rango `01-07-2026` → `31-07-2026` |
| ✅ Subvenciones a incluir | SEP · PIE · FICOM · Regular (multi-selección) |
| ✅ Colegios | Todos (850) · Por región · Selección manual |
| ✅ Formato | **PDF** · Excel · CSV — "PDF incluye membrete Numerus y firma digital opcional" |

### Vista previa de voucher contable

| Campo | Valor del mockup |
|---|---|
| N° propuesta | `VC-2026-07-0842` |
| Generado | `28 JUL 2026, 14:20` |
| Estado | `PENDIENTE DE APROBACIÓN` |
| Glosa | `Conciliación SEP RBD 25393 — jul 2026` |
| Fecha del asiento | `31-07-2026` |
| Origen | ⚠️ `Conciliación automática` |
| Líneas | `1.1.05 · Cuentas por cobrar SEP` debe `1.284,50` / `4.1.02 · Ingresos SEP` haber `1.284,50` |
| Cuadratura | `1.284,50 = 1.284,50 ✓` |
| Acción | **Enviar a contabilización** → Numerus Finanzas |

### Historial y programados

- ✅ Reportes generados, retención **90 días**, badge de formato, botón de descarga
- ✅ Reportes programados: "Conciliación mensual — Dirección" (1er día hábil, 08:00) ·
  "Resumen SEP/PIE/FICOM — Equipo auditoría" (lunes 07:30) · "Auditoría completa
  trimestral" (desactivado)

### Problemas

- ⚠️ Origen "Conciliación automática" contradice la regla #6. Debe decir **quién** aprobó
  la conciliación que originó el asiento.
- ❌ **El voucher no muestra la cadena de reglas.** Un asiento contable por `1.284,50 UF`
  sin la trazabilidad del cálculo detrás no es defendible. Regla inviolable #5.
- ❌ "Enviar a contabilización" es irreversible y cruza el límite del sistema. Necesita
  confirmación, registro en el log inmutable, y estado de resultado (enviado / aceptado /
  rechazado por Finanzas).
- ❌ Generar un reporte sobre 850 colegios en PDF es asíncrono. Falta el estado
  "generando", la notificación al terminar y el manejo de fallo.
- ❌ La retención de 90 días necesita política de borrado explícita — hay datos
  personales de menores en juego (ver `00-analisis-alcance.md` §5.3).
- ❌ Los reportes programados no tienen editor: no se puede crear uno nuevo, ni cambiar
  destinatarios, ni ver el historial de envíos.
- 🔒 El plan de cuentas NIIF PYMES con las cuentas `1.1.05`, `4.1.02`, `4.1.03`,
  `4.1.04`, `5.3.01` debe confirmarlo Numerus.
- 🔒 La firma digital avanzada requiere proveedor contratado.

---

## 5. Integración SIGE (MINEDUC)

**Ruta:** `/configuracion/integraciones/sige` · **Mockup:** `mockups/integracion-sige.html`

| Elemento | Detalle |
|---|---|
| ✅ Estado | Conectado |
| ✅ Validación automática de órdenes de pago | Toggle. Cruza cada orden contra matrícula y asistencia oficial |
| ✅ Última consulta | `Hoy, 07:45 — 247 RBD consultados` |
| ✅ Credenciales | Certificado digital institucional, **vence dic 2026**, botón "Renovar certificado" |
| ✅ Regla: matrícula vigente por RBD | Toggle |
| ✅ Regla: promedio de asistencia mensual | Toggle |
| ✅ Regla: factor de prioridad SEP | Toggle |
| ✅ Tolerancia de diferencia | `0,50` **UF** |
| ✅ Tabla de órdenes de pago | RBD · Colegio · Monto SIGE · Monto calculado · Estado |
| ✅ Estados | Validado · `Diferencia 0,24 UF` · `Matrícula no coincide` |
| ✅ Historial de consultas | 3 eventos |
| ✅ Acciones | Desconectar · Guardar cambios |

### Problemas

- ⚠️ **La tolerancia configurable es la contradicción del producto en su forma más
  concreta.** Un umbral que decide qué es discrepancia es, de hecho, un veredicto
  automático. Reencuadre: la tolerancia **clasifica** (dentro / fuera), no dictamina.
  Cambiarla debe quedar en el log inmutable con quién y cuándo, y **no puede alterar
  retroactivamente** ejecuciones ya cerradas.
- ❌ **Inconsistencia numérica del propio mockup:** para RBD 18204 muestra SIGE `942,10`
  vs calculado `918,40` — una diferencia de `23,70 UF` — y la etiqueta dice
  `Diferencia 0,24 UF`. O la etiqueta es un porcentaje mal rotulado, o es un error de
  maqueta. **Hay que definir si la tolerancia es absoluta (UF) o relativa (%).** Con
  0,50 UF de umbral, `23,70` estaría muy fuera de tolerancia.
- ❌ El certificado vence en dic 2026 y no hay alerta anticipada. Un certificado vencido
  cae la integración completa: necesita aviso a 60/30/7 días y estado degradado visible.
- ❌ No hay estado de error de la integración: servicio caído, credencial rechazada,
  timeout, rate limit.
- ❌ "Desconectar" es destructivo y no pide confirmación.
- 🔒 La documentación del servicio web SIGE y el procedimiento de certificado
  institucional no están disponibles.

---

## 6. Integración Elev Educación

**Ruta:** `/configuracion/integraciones/elev` · **Mockup:** `mockups/integracion-elev.html`

| Elemento | Detalle |
|---|---|
| ✅ Estado | Conectado |
| ✅ Sincronización de asistencia | Toggle. Asistencia diaria de **alumnos** desde Elev |
| ✅ Última sincronización | `Hoy, 06:15 — 850 colegios, 21 días de julio` |
| ✅ Nota de alcance | Asistencia de **trabajadores** (RRHH) va por **Zentime**, no por aquí |
| ✅ Ventana de cálculo | Mes calendario · **Días hábiles** · Personalizado |
| ✅ Excluir feriados y suspensiones | Toggle. Usa el calendario escolar oficial de Elev |
| ✅ Justificativos médicos | Toggle. "Suma como asistencia" |
| ✅ Umbral mínimo de días registrados | `15` días |
| ✅ Recalcular automáticamente | Toggle |
| ✅ Tabla de promedios | RBD · Colegio · Días sincronizados · Promedio · Estado |
| ✅ Estados | Calculado · Bajo el umbral mínimo · Sin datos en Elev |
| ✅ Historial de sincronización | 3 eventos |

### Problemas

- ❌ **El mockup cita mal la ley.** Dice que los justificativos médicos suman como
  asistencia "según **Ley 21.719**". La 21.719 es la ley chilena de **protección de datos
  personales** — no regula asistencia escolar. La regla de justificativos viene de
  normativa MINEDUC de subvenciones. 🔒 Hay que conseguir la referencia correcta antes de
  implementarla; es una regla con efecto directo sobre el monto.
- ❌ **Los cinco parámetros del motor de promedios cambian el resultado del cálculo.**
  Cambiar "días hábiles" por "mes calendario" mueve el promedio y por lo tanto el monto.
  Por regla #3 (reproducibilidad), esta configuración **debe estar versionada con
  vigencia igual que los factores**, y quedar congelada en el snapshot de cada ejecución.
  Hoy el mockup la trata como una preferencia editable — eso rompe la reproducibilidad.
- ❌ "Recalcular automáticamente" puede pisar el insumo de una ejecución ya lanzada.
  Debe estar bloqueado para periodos con ejecución cerrada.
- ❌ Los parámetros son globales. Con 850 colegios de distintos sostenedores, ¿aplican a
  todos por igual? Depende de quién es el tenant (ver `30-decisiones-pendientes.md`).
- 🔒 Falta el contrato de API de Elev y el calendario escolar oficial.

---

## 7. Integración Numerus Finanzas

**Ruta:** `/configuracion/integraciones/finanzas` · **Mockup:** `mockups/integracion-finanzas.html`

| Elemento | Detalle |
|---|---|
| ✅ Estado | Conectado |
| ✅ Última sincronización | `Hoy, 08:32 — 847 registros procesados` |
| ✅ Entorno | **Producción** · QA — "datos independientes, mismo formato" |
| ✅ Sincroniza: liquidaciones | SEP, PIE, FICOM y **subvención regular** |
| ✅ Sincroniza: conciliaciones aprobadas | → asiento contable automático |
| ✅ Sincroniza: discrepancias resueltas | → notas de ajuste al libro mayor (desactivado) |
| ✅ Frecuencia | Tiempo real · **Cada hora** · Diaria |
| ✅ Mapeo de cuentas | Origen NumerusNexos → Cuenta contable → Tipo de flujo |
| ✅ Reglas mapeadas | SEP → `4.1.02` (Operación) · PIE → `4.1.03` (Operación) · FICOM → `4.1.04` (Operación) · Discrepancia/ajuste → `5.3.01` (**Sin mapear**) |
| ✅ Acción | "+ Nueva regla" · "Configurar" en las sin mapear |
| ✅ Historial | 3 eventos, incluye "3 registros con cuenta sin mapear" |

### Problemas

- ❌ **Un toggle Producción/QA en la misma pantalla es peligroso.** Cambiarlo por
  accidente manda asientos contables al entorno equivocado. Debe ser una propiedad del
  ambiente de despliegue, no un control de UI; o como mínimo requerir confirmación
  fuerte y quedar en el log inmutable.
- ❌ La fila `5.3.01 · Ajustes por subvención` muestra cuenta asignada **y** estado "Sin
  mapear" a la vez. Contradictorio.
- ❌ Un asiento contable erróneo enviado no se puede "des-enviar". Falta el flujo de
  reverso y su registro.
- ❌ "Conciliaciones aprobadas → asiento automático" necesita decir explícitamente que la
  aprobación es humana (regla #6).
- 🔒 Falta el contrato de API de Numerus Finanzas (Prod y QA) y el plan de cuentas
  confirmado.

---

## 8. Notificaciones

**Ruta:** `/configuracion/notificaciones` · **Mockup:** `mockups/notificaciones.html`

| Elemento | Detalle |
|---|---|
| ✅ Canal: correo | `jonathan@numerus.cl` |
| ✅ Canal: en sistema | Centro de notificaciones in-app |
| ✅ Canal: SMS | Solo discrepancias críticas (desactivado) |
| ✅ Resumen diario | Correo a las 08:00 |
| ✅ Matriz evento × canal | 4 eventos × 3 canales |
| ✅ Frecuencia de agrupación | Inmediato · **Cada hora** · Diario. "Las alertas críticas nunca se agrupan" |

Matriz del mockup:

| Evento | Sistema | Correo | SMS |
|---|:---:|:---:|:---:|
| Discrepancia crítica | ✔ | ✔ | ✔ |
| Requiere revisión | ✔ | ✗ | ✗ |
| Conciliación completada | ✔ | ✗ | ✗ |
| Nueva sincronización MINEDUC | ✔ | ✗ | ✗ |

### Problemas

- ❌ **Falta el centro de notificaciones in-app**, que esta misma pantalla configura.
  No hay campana, ni bandeja, ni contador en ninguno de los 9 mockups.
- ❌ El canal SMS aparece desactivado pero la matriz lo tiene encendido para críticas.
  Falta definir la precedencia entre canal global y regla por evento.
- ❌ Faltan eventos operacionales importantes: certificado por vencer, job de cálculo
  fallido, archivo de carga con errores, sincronización caída, factor legal actualizado.
- ❌ La configuración es personal (`jonathan@numerus.cl`) pero la matriz parece global.
  Hay que separar preferencias de usuario de política de la organización.
- ❌ No hay definición de qué hace "crítica" a una discrepancia. Sin eso, la matriz no
  es implementable.

---

## 9. Seguridad

**Ruta:** `/configuracion/seguridad` · **Mockup:** `mockups/seguridad.html`

| Elemento | Detalle |
|---|---|
| ✅ 2FA | Obligatorio para roles **Administrador** y **Auditor** |
| ✅ Método de 2FA | **App autenticadora (TOTP)** · SMS · Correo |
| ✅ Expiración de sesión | 30 min · **2 horas** · 8 horas |
| ✅ Restricción por IP | Solo red corporativa Numerus (desactivado) |
| ✅ Sesiones activas | Dispositivo · Ubicación · Última actividad · Cerrar sesión |
| ✅ Registro de accesos | Login exitoso · Intento no verificado · Contraseña actualizada. Botón "Exportar log" |

Roles nombrados en el mockup: **Administrador** y **Auditor**. Son los únicos dos que
aparecen en las 9 pantallas. El Excel presupuesta un módulo de Identidad con
`Usuario / Rol / Permiso / Sesión`; el catálogo completo de roles no está definido.

### Problemas

- ❌ **Esta pantalla es de cuenta personal, no de organización.** "tu cuenta",
  "tus dispositivos". Un Administrador necesita además la vista de toda la organización:
  qué usuarios existen, quién tiene 2FA sin activar, cerrar la sesión de otro.
- ❌ **El registro de accesos no es el log de auditoría.** La regla inviolable #8 exige
  un log append-only encadenado por hash sobre las acciones de negocio (aprobar una
  conciliación, corregir un dato, cambiar una tolerancia). Este de aquí solo cubre
  eventos de sesión. Falta el otro entero, y es el que sostiene la propuesta de valor.
- ❌ "Exportar log" sin filtros ni rango es inútil a escala.
- ❌ 2FA obligatorio necesita su flujo de enrolamiento: QR, códigos de respaldo,
  recuperación de dispositivo perdido. Nada de eso está.
- ❌ Restricción por IP sin lista editable de rangos permitidos.
- ❌ No hay política de contraseñas, ni bloqueo por intentos fallidos, ni gestión de
  API keys para las integraciones.

---

## 10. Lo que falta y es el producto

Cinco funcionalidades ausentes del mockup. Ordenadas por impacto.

### 10.1 Trazabilidad del cálculo — "¿por qué este monto?" 🔴

**Es la pantalla más importante y no existe.** Hoy el mockup muestra `1.284,50` y nada
más. Un auditor no puede reclamarle al Estado con un número suelto.

Debe abrir, para cada `calculated_amount`:

- Qué reglas se aplicaron, **en qué orden**
- Qué factor, de **qué versión de vigencia**, con qué valor
- Qué valor de entrada alimentó cada paso, y si era `fuente_original` o
  `corregido_manualmente` (por quién, cuándo)
- El resultado intermedio de cada paso
- El hash del snapshot Parquet que congeló los datos

La arquitectura ya lo permite: el snapshot con hash y las `rules_versions` append-only
existen exactamente para esto. **Solo falta exponerlo.**

### 10.2 Flujo real de discrepancias 🔴

Hoy son etiquetas de color. Necesita: asignación a responsable, estados, SLA,
comentarios, adjuntos de evidencia, resolución con motivo — y el cierre natural del
producto: **generar el paquete de reclamo a MINEDUC** con toda la evidencia ya armada.
Ahí está el ROI que se le vende al colegio.

### 10.3 Time-travel y diff de ejecuciones 🟡

Reejecutar cualquier periodo histórico con sus factores exactos, y comparar dos
ejecuciones lado a lado mostrando qué cambió y por qué. Es la prueba viva de la
reproducibilidad que promete la regla #3.

### 10.4 Mantenedor de factores 🟡

El Excel lo presupuesta (18 h) y **no tiene mockup**. Es donde vive la regla #2
(append-only): agregar una versión nueva de USE / SEP / vigencia sin sobrescribir jamás
un valor ya usado en un cálculo. Necesita mostrar qué ejecuciones usaron cada versión.

### 10.5 Observabilidad del motor 🟡

Con 30–50 jobs concurrentes en el pico trimestral: métricas por ejecución (duración,
filas, costo), alerta ante job fallido, tablero de salud operacional.

---

## 11. Estados faltantes en las 9 pantallas

Los mockups muestran **solo el camino feliz con datos perfectos**. Cada pantalla
necesita además:

| Pantalla | Vacío | Carga | Error |
|---|---|---|---|
| Home | Colegio nuevo sin historia; cero discrepancias (celebrarlo, no mostrar tabla vacía) | Skeleton de KPIs y gráficos | Datos rancios; una fuente caída |
| Carga de asistencia | Sin cargas este periodo | Subiendo / validando (ya parcial) | Archivo corrupto, formato inválido, >50 MB, duplicado detectado, upload interrumpido |
| Proyecciones | Datos insuficientes para proyectar | Recalculando escenario | Factores desactualizados; periodo sin cerrar |
| Reportes | Sin exportaciones aún | Generando (asíncrono, 850 colegios) | Fallo de generación; Finanzas rechazó el asiento |
| SIGE | Nunca conectado | Consultando | **Certificado vencido**; servicio caído; credencial rechazada; timeout |
| Elev | Sin datos para el periodo | Sincronizando | Conexión perdida; contrato de API cambiado |
| Finanzas | Sin reglas de mapeo | Sincronizando | Cuentas sin mapear bloquean el envío; entorno equivocado |
| Notificaciones | — | — | Envío fallido; correo rebotado |
| Seguridad | Sesión única | — | 2FA fallido; IP bloqueada; sesión expirada |

Transversales: sin permiso para este recurso · tenant sin acceso · sesión expirada
a mitad de un formulario · offline · error 500.

**Esto es la mayor parte del trabajo real de frontend**, y en la planilla la Etapa 4
está en 0 horas.
