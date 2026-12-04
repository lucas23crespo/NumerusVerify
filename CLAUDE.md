# Numerus Verify

> Este archivo es el contrato de todas las sesiones de trabajo sobre este repositorio.
> Léelo entero antes de escribir código. Si algo que vas a hacer contradice la sección
> "Reglas inviolables", **para y pregunta**.

---

## 1. Qué es el producto

Numerus Verify es una plataforma **multi-tenant de auditoría y conciliación de subvenciones
escolares chilenas**, para Grupo Numerus.

Los establecimientos educacionales chilenos (identificados por su **RBD**) reciben
subvenciones del Estado: **SEP**, **PIE**, **FICOM** y **subvención regular**, calculadas
sobre factores **USE** (Art. 9 y Art. 7 del DFL 2 de Subvenciones) y la asistencia media
de los alumnos.

El sistema:

1. **Ingesta** la asistencia mensual (carga manual, API propia, o servicio web SIGE).
2. **Valida** con bloqueo estricto y permite corregir filas puntuales dejando rastro.
3. **Congela** un snapshot inmutable de los datos (Parquet + hash).
4. **Calcula** de forma reproducible el monto que corresponde a cada establecimiento.
5. **Muestra** ese monto junto al que el Estado efectivamente pagó, con **toda la cadena
   de reglas** que lo produjo.
6. **Evidencia** las diferencias para que un humano decida si reclamar.

**Lo que el sistema NO hace:** dictaminar que el Estado pagó mal. Calcula, clasifica y
evidencia. La decisión la firma una persona.

### Escala objetivo

- 850 establecimientos hoy, dimensionado para **1.200** en el pico trimestral
- **30–50 ejecuciones de cálculo concurrentes**
- Moneda de presentación: **UF**. Moneda de cálculo: por definir (ver `docs/30-decisiones-pendientes.md`)

### Documentos de referencia

| Documento | Contenido |
|---|---|
| `docs/00-analisis-alcance.md` | Análisis del presupuesto, brecha entre lo cotizado y los mockups |
| `docs/01-stack-y-presupuesto.md` | Justificación de cada herramienta del stack |
| `docs/10-tokens-de-diseno.md` | Inventario de tokens de diseño extraído de los mockups |
| `docs/11-inventario-funcional.md` | Qué hace cada pantalla, y qué falta |
| `docs/20-modelo-de-datos.md` | Modelo entidad-relación |
| `docs/30-decisiones-pendientes.md` | **ADRs abiertos. Consúltalo antes de asumir nada** |
| `docs/mockups/` | Los 9 HTML del CEO. **Referencia visual, no código a portar** |

---

## 2. Reglas inviolables

Estas ocho reglas no se negocian ni se "simplifican por ahora". Si una decisión de
implementación las compromete, **para y avisa**.

### 1. Bloqueo estricto

Cero tolerancia a errores. **No se puede iniciar un cálculo con errores de validación
pendientes.** Sin excepciones, sin flags de bypass, sin modo "forzar". Si aparece un
`--force`, `skipValidation` o `ignoreErrors` en un PR, está mal.

### 2. Factores append-only

El mantenedor de USE, SEP y vigencias **nunca sobrescribe ni borra** un valor que ya fue
usado en un cálculo. Solo agrega versiones nuevas con su rango de vigencia. En la base de
datos esto significa: sin `UPDATE` y sin `DELETE` sobre `rules_versions`.

### 3. Reproducibilidad total

Cualquier cálculo histórico debe poder reejecutarse años después y dar **exactamente** el
mismo resultado. Por eso el `DatasetBuildingEngine` congela un snapshot Parquet con hash:
el cálculo no cambia aunque los datos originales sigan actualizándose.

Corolarios prácticos:

- Nada de `NOW()`, `Date.now()`, `random()` ni orden no determinista dentro del motor.
- Aritmética **decimal exacta**, nunca coma flotante binaria, en cualquier valor monetario.
- Toda configuración que afecte el resultado (incluidos los parámetros del motor de
  promedios de Elev) va **versionada con vigencia** y congelada en el snapshot.

### 4. Trazabilidad del dato

Cada valor registra si llegó tal cual de la fuente (`fuente_original`) o si fue
corregido a mano (`corregido_manualmente`), **con quién y cuándo**.

### 5. Trazabilidad del cálculo

Todo `calculated_amount` debe poder abrirse y mostrar la **cadena completa de reglas** que
lo produjo: qué factor, qué versión de vigencia, qué valor de entrada, qué operación, en
qué orden.

**Este es el corazón del producto.** Un auditor no puede reclamar con un número suelto.
Un paso de cálculo que no deja traza es un bug, no una optimización.

### 6. Sin veredicto automático

El sistema **NO dictamina** si el Estado pagó mal. Calcula, **clasifica** (dentro o fuera
de tolerancia) y **evidencia**. La aprobación de una conciliación siempre la firma un
humano con rol **Auditor**, y queda registrada.

En la UI: nunca escribir "conciliado automáticamente". Se escribe "clasificado dentro de
tolerancia — pendiente de aprobación".

### 7. Aislamiento por tenant

Un establecimiento **jamás** accede a datos de otro. Defensa en profundidad:

- Claim de tenant en el JWT, **más**
- **Row-Level Security** en PostgreSQL

Un bug en una query no puede filtrar datos entre colegios. Cualquier acceso a datos que
no pase por el contexto de tenant es un fallo de seguridad, no un atajo.

### 8. Log de auditoría inmutable

Append-only y **encadenado por hash**. En un producto cuya propuesta de valor es la
auditabilidad, un log editable invalida el producto entero.

---

## 3. Estados de una ejecución

```
PENDING → PENDING_VALIDATION → COMPLETED | FAILED
```

**Distinguir siempre**:

- **Error de datos** — culpa del archivo. El usuario puede corregirlo. No es una falla.
- **Falla del sistema** — culpa nuestra. Va a observabilidad y alerta.

Confundirlos hace que el usuario no sepa qué hacer y que nosotros no sepamos qué arreglar.

---

## 4. Glosario de dominio

| Término | Definición |
|---|---|
| **RBD** | Rol Base de Datos. Identificador único que el MINEDUC asigna a cada establecimiento educacional en Chile. Es la llave natural del dominio. Numérico, se muestra sin formato (`25393`) |
| **Sostenedor** | Persona jurídica o natural responsable de uno o más establecimientos. Recibe la subvención del Estado. Puede tener 1 o decenas de colegios |
| **Establecimiento** | El colegio en sí, identificado por su RBD. Pertenece a un sostenedor |
| **Subvención** | Aporte del Estado por alumno, calculado sobre asistencia media. En este sistema: SEP, PIE, FICOM y regular |
| **SEP** | Subvención Escolar Preferencial (Ley 20.248). Aporte adicional por alumno **prioritario** o **preferente**, según clasificación socioeconómica. Es dato personal sensible |
| **PIE** | Programa de Integración Escolar. Subvención por alumnos con necesidades educativas especiales |
| **FICOM** | Financiamiento Compartido. Régimen en que el sostenedor cobra un copago a las familias y el Estado descuenta proporcionalmente de la subvención |
| **USE** | Unidad de Subvención Educacional. Unidad de cuenta con que se expresan las subvenciones. Se reajusta periódicamente. Los factores de los **Art. 9** (subvención base por nivel y modalidad) y **Art. 7** del DFL 2 se expresan en USE |
| **UF** | Unidad de Fomento. Unidad reajustable chilena. Es la **moneda de presentación** de los mockups. No confundir con USE |
| **Asistencia media** | Promedio de asistencia del periodo. Es el insumo principal del cálculo. Cómo se calcula (ventana, feriados, justificativos) es configurable — y por eso **debe estar versionado** |
| **Liquidación** | Documento con que el Estado detalla lo que efectivamente pagó a un sostenedor en un periodo |
| **Orden de pago** | Instrucción de pago del MINEDUC, consultable vía SIGE |
| **Conciliación** | Proceso de contrastar el monto calculado por Numerus Verify contra el monto pagado por el Estado. **La aprueba un humano** |
| **Discrepancia** | Diferencia entre monto calculado y monto pagado que queda **fuera de tolerancia**. Es una clasificación del sistema, no un veredicto |
| **Tolerancia** | Umbral configurable bajo el cual una diferencia no se marca como discrepancia. Cambiarla queda en el log inmutable y no afecta ejecuciones cerradas |
| **SIGE** | Sistema de Información General de Estudiantes, del MINEDUC. Fuente oficial de matrícula y asistencia. Se accede con certificado digital institucional |
| **Elev Educación** | Sistema de gestión escolar de Grupo Numerus. Fuente de asistencia diaria de **alumnos** |
| **Zentime** | Sistema de Grupo Numerus para asistencia de **trabajadores** (RRHH). **Fuera del alcance de Numerus Verify** |
| **Numerus Finanzas** | Módulo contable de Grupo Numerus. Recibe los asientos de las conciliaciones aprobadas |
| **Voucher contable** | Propuesta de asiento debe/haber generada a partir de una conciliación aprobada |
| **Snapshot** | Archivo Parquet inmutable con hash que congela los datos de entrada de una ejecución. Base de la reproducibilidad |
| **Ejecución** (`CalculationExecution`) | Una corrida del motor de cálculo sobre un tenant y un periodo |
| **Tenant** | Unidad de aislamiento de datos. **Todavía no está definido si es el establecimiento o el sostenedor** — ver `docs/30-decisiones-pendientes.md` |

### Términos de dominio que NO se traducen

En código, identificadores y nombres de tabla se usan tal cual, en minúscula:

`rbd` · `sostenedor` · `establecimiento` · `subvencion` · `sep` · `pie` · `ficom` ·
`use` · `uf` · `sige` · `liquidacion` · `voucher`

> `use` es palabra reservada en varios contextos (hook de React, `USE` de SQL). Cuando
> haya ambigüedad, calificar: `useFactor`, `factor_use`, `valorUse`. Nunca `useValue` a
> secas en un archivo `.tsx`.

---

## 5. Stack

> **Este repositorio contiene solo `apps/web`**, el prototipo de interfaz con datos de
> demostración. `apps/api`, `apps/engine`, `packages/` e `infra/` se retiraron: eran
> esqueletos que el frontend no usaba. Lo que sigue describe el producto objetivo.

Monorepo **pnpm + Turborepo**.

```
apps/
  web/         Next.js 16 (App Router) + TypeScript + Tailwind + shadcn/ui
               TanStack Query, TanStack Table, Recharts,
               react-hook-form + Zod, Uppy (tus) para cargas reanudables,
               nuqs para filtros en la URL
  api/         NestJS + TypeScript — el GrantCoreService
               Drizzle ORM (NO Prisma)
  engine/      Python 3.12 + Polars + PyArrow
               DatasetBuildingEngine y GrantEngine
               Pydantic para las reglas, pytest + Hypothesis para las fórmulas
packages/
  shared/      Tipos y schemas Zod compartidos web ↔ api
  contracts/   OpenAPI generado
infra/         Terraform
docs/          Documentación de diseño y decisiones
```

### Por qué Drizzle y no Prisma

El modelo exige **particionado por `tenant_id`** y **Row-Level Security** en PostgreSQL.
Drizzle deja escribir SQL crudo donde importa; Prisma pelea con ambas cosas.

### Por qué Python para el motor

Polars sobre los volúmenes del pico trimestral. Y **Hypothesis**: para fórmulas con
consecuencia legal, el property-based testing vale su peso en oro — en vez de 10 casos de
ejemplo, generas miles de combinaciones y verificás invariantes.

### Infraestructura destino (GCP)

Cloud Run service (`numerusnexos-core`) + Cloud Run Job (`numerusnexos-calc-engine`) ·
Cloud SQL PostgreSQL 16 particionado por `tenant_id` · Cloud Storage con áreas `raw/` y
`datasets/` · Cloud Tasks · Cloud Scheduler · Secret Manager · VPC + Serverless VPC
Access · Artifact Registry · Cloud Logging + Monitoring.

Todo aprovisionado con **Terraform**. CI/CD con **GitHub Actions**.

### Calidad

| Área | Herramienta |
|---|---|
| Lint + formato (TS/JS/JSON) | **Biome** |
| Lint + formato (Python) | **ruff** |
| Tests web/api | **Vitest** |
| Tests engine | **pytest + Hypothesis** |
| Tests E2E | **Playwright** |

---

## 6. Convenciones de código

### 6.1 Idioma

**Regla:** interfaz en español, código en inglés.

| Qué | Idioma |
|---|---|
| Texto de interfaz visible al usuario | **Español** |
| Mensajes de error mostrados al usuario | **Español** |
| Nombres de dominio en la UI | **Español** |
| Identificadores, funciones, variables, tipos | **Inglés** |
| Comentarios y docstrings | **Inglés** |
| Mensajes de commit | **Español** (es el idioma del equipo) |
| Documentación en `docs/` | **Español** |
| Nombres de tabla y columna | **Inglés**, salvo términos de dominio (§4) |

```ts
// ✅
function calculateSepAmount(rbd: number, periodo: Period): Money { }
const errorMessage = "No se puede iniciar el cálculo con errores pendientes";

// ❌
function calcularMontoSep(rbd: number, periodo: Period): Money { }
const errorMessage = "Cannot start calculation with pending errors";
```

### 6.2 Dinero y decimales

**Nunca `number` de JavaScript ni `float` de Python para un valor monetario.**

- TypeScript: tipo `Money` explícito con decimal exacto. Nunca `number` suelto.
- Python: `decimal.Decimal`, nunca `float`.
- PostgreSQL: `NUMERIC`, nunca `DOUBLE PRECISION`.
- Toda operación monetaria declara su **política de redondeo** y en qué paso se aplica.
  El redondeo cambia el resultado y por lo tanto es parte de la cadena de reglas (regla #5).

### 6.3 Nada de fórmulas inventadas

> **Todavía no existe el catálogo oficial de fórmulas legales** — USE Art. 9 y Art. 7,
> SEP por tramo, PIE, FICOM y subvención regular.

Si te falta una fórmula, un factor o un valor:

1. **NO lo inventes.** Ni siquiera "de ejemplo", ni "por ahora", ni en un test.
2. Define la **interfaz** de la regla (entradas, salidas, tipos).
3. Marca el caso explícitamente como pendiente:

```python
raise PendingLegalRuleError(
    rule="sep.factor_por_tramo",
    reason="Catálogo oficial de tramos SEP no disponible. Ver docs/30-decisiones-pendientes.md",
)
```

Un valor plausible enterrado en el código es más caro que un error que no compila.

### 6.4 Antes de crear un archivo

Revisa si ya existe algo parecido. Nada de duplicar. En particular:

- Los schemas Zod vivirán **una sola vez**, compartidos entre web y api, y se importan.
- Los tipos de dominio no se redeclaran por app.
- La superficie del sistema de diseño existe una vez, en la variante base de `Card`.

### 6.4b Dos áreas, dos shells

La app tiene **dos áreas separadas**, no una con secciones:

- **Portal Cliente** (`app/(dashboard)`) — lo usa el sostenedor. Árbol propio
  (`lib/navigation.ts`), `TenantProvider` con el sostenedor fijo y selector
  "RBD - Nombre colegio". Sin lenguaje de Consola ("Auditor", "aprobación", "veredicto").
- **Consola** (`app/consola`) — la usa el equipo Numerus. Su propio árbol
  (`lib/consola-navigation.ts`) y su propio `TenantProvider`: lee la cartera del
  rol ("Toda mi cartera" por defecto) y se puede acotar a un sostenedor y un colegio.

Ambas usan el mismo shell (`components/shell/app-shell.tsx`: sidebar negro +
barra superior), cada una con **su** árbol. El ámbito guardado de cada área es
independiente; el del Portal nunca sale de su sostenedor.

Los mockups las separan con badge distinto (`PORTAL CLIENTE` vs `CONSOLA
NUMERUS VERIFY`), breadcrumb distinto y audiencia distinta. **No mezclar los
árboles de navegación**: "Factores Maestros" no puede quedar a un click de un
usuario de colegio. Cuando exista auth, el gate de rol va en
`app/consola/layout.tsx`, en un solo lugar.

### 6.5 Frontend

- shadcn/ui sobre tokens **semánticos** (`--color-surface`, `--color-state-error`), no
  literales (`--blue-black`, `--celeste`). Ver `docs/10-tokens-de-diseno.md` §9.
- **El contrato de temas manda** (ver la cabecera de `apps/web/src/app/globals.css`).
  Solo dos familias de token cambian entre claro y oscuro: **superficie** y **texto**.
  La marca, las series de gráficos y los colores de estado son idénticos en ambos
  temas — un verde "conforme" tiene que ser el mismo verde en los dos, o dos personas
  leyendo la misma cifra no estarán leyendo la misma cifra.
- Por lo mismo: **nunca escribas `text-white/40` ni `bg-white/6`**. Son valores que
  solo existen en el tema oscuro y desaparecen en el claro. Usa un token de rol.
  La única excepción es el panel del hero de sign-in, que es un gráfico a sangre
  sobre fondo negro fijo y está documentado como tal en su propio comentario.
- **Nunca portar el markup del mockup.** `div` con `cursor: pointer` no es un botón.
  Radix da la semántica y el foco gratis; copiar el HTML la pierde.
- **Cada estado se comunica con ícono + texto + color**, nunca solo color.
- Toda pantalla necesita sus estados **vacío, de carga y de error** antes de darse por
  terminada. Ver `docs/11-inventario-funcional.md` §11.
- Filtros en la URL con `nuqs`, para que una vista filtrada se pueda compartir por link.
- Tablas con TanStack Table. Con 850–1.200 filas, una `<table>` a mano no aguanta.

### 6.6 Backend

- Ningún acceso a datos sin contexto de tenant. Sin excepción.
- Toda mutación de negocio escribe en el log de auditoría inmutable, en la misma
  transacción que la mutación.
- Las migraciones nunca hacen `UPDATE` ni `DELETE` sobre `rules_versions` ni sobre el log
  de auditoría.

### 6.7 Tests

- Toda fórmula legal se prueba con **Hypothesis**, no solo con casos de ejemplo. Las
  invariantes (monotonía, no-negatividad, cotas) valen más que los ejemplos.
- Todo bug de cálculo entra al repo primero como test que falla.
- El motor tiene un test de **reproducibilidad**: misma entrada + mismos factores ⇒
  mismo hash de salida.

### 6.8 Commits

Convencional, en español, en imperativo:

```
feat(engine): agregar cadena de reglas para subvención base
fix(api): aislar consulta de discrepancias por tenant
docs: registrar decisión sobre unidad de tenant
```

---

## 7. Cómo trabajar en este repositorio

- **Preferir preguntar a asumir.** Este proyecto tiene consecuencias legales y
  financieras reales: un supuesto silencioso es más caro que una pregunta.
- **Consultar `docs/30-decisiones-pendientes.md` antes de asumir** cualquier cosa sobre
  tenant, fórmulas, moneda de cálculo o modelo de permisos.
- **Trabajar en pasos revisables.** Mostrar el plan antes de cambios grandes.
- **Los mockups son referencia, no fuente.** Muestran solo el camino feliz con datos
  perfectos, y en varios puntos contradicen las reglas inviolables. Están anotados en
  `docs/11-inventario-funcional.md`.

### Comandos

```bash
pnpm install          # instalar dependencias del monorepo
pnpm dev              # levantar la web en desarrollo
pnpm build            # compilar todo
pnpm check            # Biome: lint + formato
pnpm check:fix        # Biome con autofix
pnpm typecheck        # TypeScript
pnpm test             # Vitest
```
