# NumerusNexos — Modelo entidad-relación (propuesta)

> **Estado: propuesta para revisión. No hay migraciones escritas.**
> Antes de escribir una sola migración hay que cerrar las decisiones de
> `30-decisiones-pendientes.md` — sobre todo D-01 (quién es el tenant), que cambia dos
> tablas de este modelo.

Cubre los cinco schemas ya definidos en el presupuesto —`normalized`, `rules_versions`,
`executions`, `results`, `validation_reports`— más `identity` y `audit`.

---

## 0. Principios que el modelo tiene que sostener

Cada regla inviolable de `CLAUDE.md` §2 deja una marca concreta en el esquema. Si una
tabla no la respeta, la regla es decorativa.

| Regla | Cómo se materializa |
|---|---|
| #1 Bloqueo estricto | `validation_report.blocking_error_count`; constraint que impide `execution.status = COMPLETED` si hubo errores bloqueantes |
| #2 Factores append-only | `factor_version` sin `UPDATE`/`DELETE`; trigger que los rechaza; cierre de vigencia por fila nueva, no por edición |
| #3 Reproducibilidad | `execution_snapshot` con hash; `execution_ruleset_binding` congela qué versiones se usaron; `NUMERIC` en todo monto |
| #4 Trazabilidad del dato | `normalized_value.origin` + `data_correction` |
| #5 Trazabilidad del cálculo | `result_trace_step` — la tabla más importante del modelo |
| #6 Sin veredicto automático | `reconciliation.approved_by` obligatorio para `APPROVED`; `classification` ≠ veredicto |
| #7 Aislamiento por tenant | `tenant_id` en toda tabla de negocio + particionado + RLS |
| #8 Log inmutable | `audit_log_entry` encadenado por `prev_hash` / `entry_hash` |

---

## 1. Identidad y tenancy

### La ambigüedad del tenant, modelada explícitamente

**No resolvemos si el tenant es el sostenedor o el establecimiento.** El modelo soporta
las dos lecturas y deja la decisión para D-01:

- `tenant` es una entidad **propia**, con un `scope` que dice qué representa
  (`SOSTENEDOR` o `ESTABLECIMIENTO`).
- `tenant_establecimiento` es la tabla puente: un tenant de scope `ESTABLECIMIENTO` tiene
  exactamente una fila; uno de scope `SOSTENEDOR` tiene N.
- **Todo el resto del sistema referencia `tenant_id`, nunca `sostenedor_id` ni `rbd`
  directamente** para efectos de aislamiento.

El costo de esta indirección es una tabla puente. El beneficio es que si mañana un
sostenedor con 12 colegios entra al sistema, no se reescribe el modelo de permisos ni la
política de RLS. Es la decisión barata ahora y carísima después.

```mermaid
erDiagram
    TENANT ||--o{ TENANT_ESTABLECIMIENTO : agrupa
    TENANT ||--o{ USUARIO_ROL : "delimita"
    TENANT ||--o{ SESION : "contexto de"
    SOSTENEDOR ||--o{ ESTABLECIMIENTO : "es responsable de"
    SOSTENEDOR ||--o| TENANT : "puede ser"
    ESTABLECIMIENTO ||--o{ TENANT_ESTABLECIMIENTO : "pertenece a"
    USUARIO ||--o{ USUARIO_ROL : tiene
    USUARIO ||--o{ SESION : abre
    USUARIO ||--o{ MFA_ENROLLMENT : registra
    ROL ||--o{ USUARIO_ROL : "se asigna en"
    ROL ||--o{ ROL_PERMISO : otorga
    PERMISO ||--o{ ROL_PERMISO : "se agrupa en"

    TENANT {
        uuid id PK
        text scope "SOSTENEDOR | ESTABLECIMIENTO — ver D-01"
        uuid sostenedor_id FK "no nulo si scope=SOSTENEDOR"
        text display_name
        boolean is_active
        timestamptz created_at
    }

    SOSTENEDOR {
        uuid id PK
        text rut UK "RUT del sostenedor"
        text razon_social
        text tipo "municipal | particular_subvencionado | SLEP | otro"
    }

    ESTABLECIMIENTO {
        integer rbd PK "llave natural del dominio"
        uuid sostenedor_id FK
        text nombre
        text comuna
        text region
        boolean tiene_ficom "régimen de financiamiento compartido"
        daterange vigencia_reconocimiento
    }

    TENANT_ESTABLECIMIENTO {
        uuid tenant_id PK,FK
        integer rbd PK,FK
        daterange vigencia "un colegio puede cambiar de sostenedor"
    }

    USUARIO {
        uuid id PK
        citext email UK
        text password_hash
        text nombre
        boolean is_active
        timestamptz last_login_at
    }

    ROL {
        uuid id PK
        text codigo UK "administrador | auditor | ... — catálogo incompleto"
        text nombre
        boolean requires_mfa "true para administrador y auditor"
    }

    PERMISO {
        uuid id PK
        text codigo UK "recurso.accion"
        text descripcion
    }

    ROL_PERMISO {
        uuid rol_id PK,FK
        uuid permiso_id PK,FK
    }

    USUARIO_ROL {
        uuid usuario_id PK,FK
        uuid rol_id PK,FK
        uuid tenant_id PK,FK "el rol se ejerce EN un tenant"
        timestamptz granted_at
        uuid granted_by FK
    }

    SESION {
        uuid id PK
        uuid usuario_id FK
        uuid tenant_id FK "tenant activo de la sesión"
        text device_label
        inet ip_address
        text location
        boolean mfa_verified
        timestamptz issued_at
        timestamptz expires_at
        timestamptz revoked_at
    }

    MFA_ENROLLMENT {
        uuid id PK
        uuid usuario_id FK
        text method "TOTP | SMS | EMAIL"
        text secret_ref "referencia a Secret Manager, nunca el secreto"
        timestamptz confirmed_at
    }
```

**Notas**

- `USUARIO_ROL` lleva `tenant_id` en la PK: un usuario puede ser Auditor en un tenant y
  no tener acceso a otro. Sin esto, un usuario de Numerus con acceso a un colegio lo
  tendría a los 850.
- `SESION.tenant_id` es el tenant **activo**, no el único. Un usuario multi-tenant cambia
  de contexto y eso emite una sesión nueva o un token nuevo.
- El catálogo de roles está incompleto: los mockups solo nombran **Administrador** y
  **Auditor**. Ver D-02.
- Los códigos de `PERMISO` son `recurso.accion` (`conciliacion.aprobar`,
  `factor.crear`). Nunca se hardcodea un rol en el código; se chequea permiso.

---

## 2. Ingesta y datos normalizados (`normalized`)

```mermaid
erDiagram
    INGEST_FILE ||--o{ NORMALIZED_ATTENDANCE : produce
    INGEST_FILE ||--o| VALIDATION_REPORT : genera
    NORMALIZED_ATTENDANCE ||--o{ NORMALIZED_VALUE : contiene
    NORMALIZED_VALUE ||--o| DATA_CORRECTION : "puede tener"
    ESTABLECIMIENTO ||--o{ NORMALIZED_ATTENDANCE : "es sujeto de"

    INGEST_FILE {
        uuid id PK
        uuid tenant_id FK
        text source "MANUAL | API | SIGE | ELEV"
        text gcs_uri "área raw/, inmutable"
        text original_filename
        bigint size_bytes
        text content_sha256 UK "idempotencia: mismo archivo no se procesa dos veces"
        text periodo "AAAA-MM"
        text status "RECEIVED | PARSED | VALIDATED | REJECTED"
        uuid uploaded_by FK
        timestamptz received_at
    }

    NORMALIZED_ATTENDANCE {
        uuid id PK
        uuid tenant_id FK
        integer rbd FK
        text periodo "AAAA-MM"
        uuid ingest_file_id FK
        integer dias_registrados
        integer dias_habiles_periodo
        numeric asistencia_promedio "NUMERIC, jamás float"
        timestamptz ingested_at
    }

    NORMALIZED_VALUE {
        uuid id PK
        uuid tenant_id FK
        uuid attendance_id FK
        text campo "qué valor es"
        numeric valor
        text origin "fuente_original | corregido_manualmente"
        text source_ref
    }

    DATA_CORRECTION {
        uuid id PK
        uuid tenant_id FK
        uuid normalized_value_id FK
        numeric valor_original "se conserva verbatim"
        numeric valor_corregido
        text motivo "obligatorio"
        uuid corrected_by FK
        timestamptz corrected_at
    }
```

**Notas**

- `content_sha256` con índice único por tenant resuelve la idempotencia: subir dos veces
  el mismo archivo se detecta y se ofrece reemplazo explícito en vez de duplicar.
- El archivo original vive en `raw/` y **nunca se modifica**. Corregir una fila crea una
  `DATA_CORRECTION`, no un archivo nuevo. Eso es lo que permite "corregir sin resubir".
- `NORMALIZED_VALUE` es fila-por-valor y no columna-por-campo a propósito: la trazabilidad
  de origen (regla #4) es por valor individual, no por registro.
- `asistencia_promedio` se **deriva** de los parámetros versionados del motor de promedios
  (§3). Guardarla sin guardar con qué configuración se calculó rompe la reproducibilidad.

---

## 3. Reglas y vigencias (`rules_versions`) — append-only

Este es el schema que sostiene la regla #2 y la #3. **Nunca se hace `UPDATE` ni `DELETE`
acá.** Cerrar una vigencia es insertar una fila nueva, no editar la anterior.

```mermaid
erDiagram
    FACTOR_CATALOG ||--o{ FACTOR_VERSION : versiona
    RULESET_VERSION ||--o{ RULESET_FACTOR : incluye
    FACTOR_VERSION ||--o{ RULESET_FACTOR : "es referenciado por"
    RULESET_VERSION ||--o{ EXECUTION_RULESET_BINDING : "se congela en"
    ENGINE_CONFIG_VERSION ||--o{ EXECUTION_RULESET_BINDING : "se congela en"

    FACTOR_CATALOG {
        uuid id PK
        text codigo UK "use.art9.<nivel> | sep.tramo.<n> | pie.<tipo> | ficom.<tramo>"
        text subvencion "SEP | PIE | FICOM | REGULAR"
        text descripcion
        text unidad "USE | CLP | FACTOR"
        text fuente_legal "norma y artículo — PENDIENTE"
    }

    FACTOR_VERSION {
        uuid id PK
        uuid factor_id FK
        numeric valor "NUMERIC exacto"
        daterange vigencia "sin solape por factor — constraint EXCLUDE"
        text decreto "acto administrativo que lo fija"
        text fuente_url
        uuid created_by FK
        timestamptz created_at
        boolean is_superseded "derivado, nunca editado a mano"
    }

    RULESET_VERSION {
        uuid id PK
        text version UK "semántica, monótona"
        text descripcion
        text engine_git_sha "qué código produjo este ruleset"
        timestamptz published_at
        uuid published_by FK
    }

    RULESET_FACTOR {
        uuid ruleset_version_id PK,FK
        uuid factor_version_id PK,FK
        integer orden "el orden de aplicación es parte de la regla"
    }

    ENGINE_CONFIG_VERSION {
        uuid id PK
        uuid tenant_id FK
        text ventana_calculo "MES_CALENDARIO | DIAS_HABILES | PERSONALIZADO"
        boolean excluir_feriados
        boolean justificativos_suman
        integer umbral_minimo_dias
        daterange vigencia
        uuid created_by FK
    }
```

**Notas**

- `daterange` + constraint `EXCLUDE USING gist` garantiza que dos versiones del mismo
  factor no se solapen en el tiempo. Es la salvaguarda que hace que "qué factor regía el
  15 de marzo de 2025" tenga **una** respuesta.
- `ENGINE_CONFIG_VERSION` es la corrección más importante frente al mockup: los cinco
  parámetros del motor de promedios de Elev **cambian el monto calculado**, así que van
  versionados con vigencia igual que los factores, no como preferencia editable. Ver
  `11-inventario-funcional.md` §6.
- `FACTOR_CATALOG.fuente_legal` y todos los `FACTOR_VERSION` están **vacíos**: el catálogo
  oficial de fórmulas no existe todavía. Ver D-05. Las tablas están; los valores no se
  inventan.

---

## 4. Ejecuciones y validación (`executions`, `validation_reports`)

```mermaid
erDiagram
    CALCULATION_EXECUTION ||--|| EXECUTION_SNAPSHOT : congela
    CALCULATION_EXECUTION ||--|| EXECUTION_RULESET_BINDING : fija
    CALCULATION_EXECUTION ||--o| VALIDATION_REPORT : evalua
    CALCULATION_EXECUTION ||--o{ CALCULATION_RESULT : produce
    VALIDATION_REPORT ||--o{ VALIDATION_FINDING : detalla

    CALCULATION_EXECUTION {
        uuid id PK
        uuid tenant_id FK
        text periodo "AAAA-MM"
        text status "PENDING | PENDING_VALIDATION | COMPLETED | FAILED"
        text failure_kind "DATA_ERROR | SYSTEM_FAILURE — solo si FAILED"
        text failure_detail
        uuid parent_execution_id FK "reejecución: apunta al original"
        text trigger "MANUAL | SCHEDULED | REPLAY | SIMULATION"
        boolean is_simulation "una proyección NUNCA es un cálculo oficial"
        uuid requested_by FK
        timestamptz started_at
        timestamptz finished_at
        integer duration_ms
        bigint rows_processed
    }

    EXECUTION_SNAPSHOT {
        uuid id PK
        uuid execution_id FK
        text gcs_uri "área datasets/, Parquet"
        text content_sha256 "el hash que hace reproducible el cálculo"
        bigint row_count
        bigint size_bytes
        timestamptz built_at
    }

    EXECUTION_RULESET_BINDING {
        uuid execution_id PK,FK
        uuid ruleset_version_id FK
        uuid engine_config_version_id FK
        text engine_git_sha
        text engine_runtime "python 3.12.x, polars x.y"
    }

    VALIDATION_REPORT {
        uuid id PK
        uuid tenant_id FK
        uuid ingest_file_id FK
        uuid execution_id FK
        integer total_rows
        integer valid_rows
        integer warning_count
        integer blocking_error_count "si > 0 el cálculo NO puede iniciar"
        timestamptz generated_at
    }

    VALIDATION_FINDING {
        uuid id PK
        uuid tenant_id FK
        uuid report_id FK
        integer rbd
        integer source_row
        text codigo "RBD_NO_EXISTE | DIAS_FALTANTES | FORMATO_INVALIDO | ..."
        text severity "ERROR | WARNING"
        text campo
        text valor_recibido
        text mensaje "en español, mostrable al usuario"
        boolean resolved_by_correction
        uuid correction_id FK
    }
```

**Notas**

- **El bloqueo estricto es un constraint, no un `if`.** Una ejecución no pasa a
  `COMPLETED` con `blocking_error_count > 0`. Que dependa de código de aplicación es
  exactamente cómo aparece un flag de bypass seis meses después.
- `is_simulation` separa proyecciones de cálculos oficiales en la misma tabla. Un
  escenario del simulador es una ejecución más — misma reproducibilidad, misma traza — pero
  **jamás** puede alimentar una conciliación ni un asiento contable.
- `parent_execution_id` habilita el time-travel y el diff entre ejecuciones
  (`11-inventario-funcional.md` §10.3).
- `EXECUTION_RULESET_BINDING` guarda también el `git_sha` del motor y su runtime. Los
  factores idénticos con código distinto pueden dar resultados distintos; sin esto la
  reproducibilidad es una promesa, no un hecho.

---

## 5. Resultados, trazabilidad y conciliación (`results`)

Acá vive la regla #5. `RESULT_TRACE_STEP` es lo que separa este producto de un dashboard.

```mermaid
erDiagram
    CALCULATION_RESULT ||--o{ RESULT_TRACE_STEP : "se explica por"
    CALCULATION_RESULT ||--o| RECONCILIATION : "se concilia en"
    OFFICIAL_AMOUNT ||--o| RECONCILIATION : "se contrasta en"
    RECONCILIATION ||--o| DISCREPANCY : "puede abrir"
    RECONCILIATION ||--o{ ACCOUNTING_VOUCHER : origina
    DISCREPANCY ||--o{ DISCREPANCY_EVENT : "registra"
    RESULT_TRACE_STEP }o--|| FACTOR_VERSION : aplica

    CALCULATION_RESULT {
        uuid id PK
        uuid tenant_id FK
        uuid execution_id FK
        integer rbd FK
        text periodo
        text subvencion "SEP | PIE | FICOM | REGULAR"
        numeric calculated_amount "NUMERIC"
        text moneda_calculo "ver D-04"
        numeric monto_uf "presentación"
        numeric uf_valor_usado "qué UF se usó"
        date uf_fecha "y de qué fecha — política en D-04"
    }

    RESULT_TRACE_STEP {
        uuid id PK
        uuid tenant_id FK
        uuid result_id FK
        integer orden "el orden importa y es parte de la regla"
        text regla "identificador de la regla aplicada"
        uuid factor_version_id FK "qué versión exacta se usó"
        jsonb entradas "valores de entrada del paso"
        text operacion "descripción legible de la operación"
        numeric valor_salida
        text redondeo "política aplicada en este paso"
    }

    OFFICIAL_AMOUNT {
        uuid id PK
        uuid tenant_id FK
        integer rbd FK
        text periodo
        text subvencion
        numeric monto "lo que el Estado efectivamente pagó"
        text fuente "SIGE | LIQUIDACION | ORDEN_PAGO"
        text documento_ref
        timestamptz obtenido_at
    }

    RECONCILIATION {
        uuid id PK
        uuid tenant_id FK
        uuid result_id FK
        uuid official_amount_id FK
        numeric diferencia
        text classification "DENTRO_TOLERANCIA | FUERA_TOLERANCIA — clasificación, NO veredicto"
        uuid tolerance_version_id FK "qué tolerancia regía"
        text status "PENDIENTE | APROBADA | RECHAZADA"
        uuid approved_by FK "obligatorio si APROBADA — regla #6"
        timestamptz approved_at
        text nota_aprobacion
    }

    DISCREPANCY {
        uuid id PK
        uuid tenant_id FK
        uuid reconciliation_id FK
        text severity "CRITICA | REVISION"
        text status "ABIERTA | EN_ANALISIS | RECLAMADA | RESUELTA | DESCARTADA"
        uuid assigned_to FK
        timestamptz sla_due_at
        text resolucion_motivo
        timestamptz resolved_at
    }

    DISCREPANCY_EVENT {
        uuid id PK
        uuid tenant_id FK
        uuid discrepancy_id FK
        text tipo "COMENTARIO | CAMBIO_ESTADO | ADJUNTO | ASIGNACION"
        text contenido
        text gcs_uri "evidencia adjunta"
        uuid actor_id FK
        timestamptz occurred_at
    }

    ACCOUNTING_VOUCHER {
        uuid id PK
        uuid tenant_id FK
        uuid reconciliation_id FK
        text numero UK "VC-AAAA-MM-NNNN"
        date fecha_asiento
        text glosa
        text status "PROPUESTO | APROBADO | ENVIADO | ACEPTADO | RECHAZADO"
        text entorno_destino "PRODUCCION | QA"
        timestamptz sent_at
        text respuesta_finanzas
    }
```

**Notas**

- `RESULT_TRACE_STEP` es la tabla de mayor volumen del sistema: 1.200 colegios × 4
  subvenciones × N pasos × 12 periodos. Va particionada por `tenant_id` **y** subparticionada
  por periodo, y probablemente con retención distinta al resto. Ver D-07.
- `classification` es deliberadamente `DENTRO_TOLERANCIA` / `FUERA_TOLERANCIA` y no
  `OK` / `ERROR`. El nombre de la columna es parte del cumplimiento de la regla #6.
- `tolerance_version_id` apunta a una tolerancia versionada. Cambiar la tolerancia hoy no
  puede reclasificar una conciliación cerrada ayer.
- `approved_by` no nulo cuando `status = APROBADA`, como constraint.
- Falta modelar el **paquete de reclamo a MINEDUC** (`11-inventario-funcional.md` §10.2).
  Se agrega cuando se defina qué exige el MINEDUC formalmente.

---

## 6. Log de auditoría inmutable (`audit`)

```mermaid
erDiagram
    AUDIT_LOG_ENTRY {
        bigint seq PK "secuencia monótona por tenant"
        uuid tenant_id FK
        text prev_hash "entry_hash de la fila anterior"
        text entry_hash "sha256 sobre payload canónico + prev_hash"
        text action "conciliacion.aprobar | factor.crear | dato.corregir | ..."
        text entity_type
        uuid entity_id
        jsonb payload "estado antes y después"
        uuid actor_id FK
        inet actor_ip
        uuid session_id FK
        timestamptz occurred_at
    }
```

**Notas**

- **Sin `UPDATE`, sin `DELETE`.** Se garantiza con permisos de rol de Postgres —
  el rol de la aplicación solo tiene `INSERT` y `SELECT` sobre esta tabla— y con un
  trigger que rechaza lo demás. Que dependa de disciplina del código no es garantía.
- `entry_hash = sha256(canonical(payload) || prev_hash || seq || tenant_id)`. Verificar la
  cadena detecta cualquier fila borrada o alterada.
- Este log es de **acciones de negocio**, distinto del registro de accesos de la pantalla
  de Seguridad, que es de eventos de sesión. Son dos cosas y hacen falta las dos
  (`11-inventario-funcional.md` §9).
- Toda escritura al log ocurre **en la misma transacción** que la mutación que registra.
  Si el log falla, la mutación se revierte.

---

## 7. Aislamiento por tenant

Defensa en profundidad, tres capas:

1. **JWT** con claim de tenant → resuelto por el módulo de Identidad en cada request.
2. **RLS en PostgreSQL** — política sobre cada tabla de negocio:
   ```sql
   CREATE POLICY tenant_isolation ON <tabla>
     USING (tenant_id = current_setting('app.tenant_id')::uuid);
   ```
   La aplicación hace `SET LOCAL app.tenant_id` al abrir la transacción. El rol de
   aplicación **no** tiene `BYPASSRLS`.
3. **Particionado por `tenant_id`**, que además da la escala del pico trimestral.

> **Con 850–1.200 tenants, particionar por lista sobre `tenant_id` da 1.200 particiones
> por tabla.** El planner de Postgres se degrada bastante antes de eso. La opción
> realista es **particionar por hash de `tenant_id`** en 32–64 particiones, y
> subparticionar por periodo las tablas grandes (`result_trace_step`,
> `normalized_value`). Esto está abierto como D-07 y hay que medirlo antes de decidir.

**Toda tabla de negocio lleva `tenant_id`, incluso cuando sea derivable por join.**
Derivarlo por join significa que la política de RLS depende de otra tabla, y eso es
exactamente el bug que la regla #7 quiere hacer imposible.

---

## 8. Convenciones del esquema

| Tema | Convención |
|---|---|
| Llaves primarias | `uuid` v7 (ordenable en el tiempo), salvo `establecimiento.rbd` que usa su llave natural, y `audit_log_entry.seq` que es `bigint` monótono |
| Dinero | `NUMERIC` siempre. **Nunca** `DOUBLE PRECISION`. Precisión y escala se fijan cuando se conozca el catálogo legal |
| Fechas | `timestamptz` para instantes, `date` para fechas de negocio, `daterange` para vigencias |
| Periodo | `text` `AAAA-MM`, con constraint de formato. Es la unidad de negocio, no una fecha |
| Enums | `text` + `CHECK`, no `ENUM` de Postgres — agregar un valor a un `ENUM` en migración es más doloroso |
| Nombres | Inglés, salvo términos de dominio: `rbd`, `sostenedor`, `establecimiento`, `subvencion`, `periodo` (`CLAUDE.md` §4) |
| Borrado | Ninguna tabla de negocio se borra físicamente. `is_active` o `revoked_at`. `rules_versions` y `audit` no admiten borrado ni siquiera lógico |

---

## 9. Qué falta en este modelo

Consciente y explícito:

1. **Valores de factores** — no hay ni uno. Bloqueado por D-05 (catálogo legal).
2. **Catálogo de roles y permisos** — solo se conocen Administrador y Auditor. D-02.
3. **Paquete de reclamo a MINEDUC** — falta saber qué exige formalmente el MINEDUC.
4. **Plan de cuentas contable** — `ACCOUNTING_VOUCHER` no tiene todavía sus líneas
   debe/haber ni el mapeo a cuentas. Bloqueado por el plan NIIF PYMES de Numerus.
5. **Serie UF** — falta decidir la política de fecha de conversión. D-04.
6. **Notificaciones** — el schema no está; se modela cuando se defina qué hace "crítica"
   a una discrepancia.
7. **Matrícula** — SIGE valida matrícula por RBD y el modelo todavía no la representa.
   Hace falta el contrato de SIGE primero.

---

## 10. Siguiente paso

1. Revisar este modelo y marcar lo que no cuadre con el negocio.
2. Cerrar D-01 (tenant) — cambia `TENANT` y `USUARIO_ROL`.
3. Cerrar D-04 (moneda de cálculo) — cambia `CALCULATION_RESULT`.
4. Medir D-07 (estrategia de particionado) con datos sintéticos a escala de 1.200 tenants.
5. **Recién ahí** escribir la primera migración Drizzle.
