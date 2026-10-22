# NumerusNexos — Decisiones pendientes

Registro de decisiones abiertas detectadas en la sesión de fundaciones (31-jul-2026).
**Consultar este archivo antes de asumir cualquier cosa** sobre tenant, fórmulas, moneda
o modelo de permisos.

Los **insumos externos** que hay que conseguir (muestras de archivos, contratos de API,
padrón MINEDUC, plan de cuentas) están listados en `00-analisis-alcance.md` §5.1 y no se
repiten acá. Esto son *decisiones*, no *insumos* — aunque varias dependan de ellos.

## Índice por urgencia

| Cuándo hay que cerrarla | Decisiones |
|---|---|
| **Bloquea todo. Ahora.** | D-01 · D-02 · D-03 |
| Antes de la primera migración | D-04 · D-06 · D-07 |
| Antes de escribir el motor | D-05 · D-11 · D-19 |
| Antes de construir pantallas | D-08 · D-09 · D-10 |
| Antes de producción | D-12 · D-13 · D-14 · D-15 |
| Operativas, sin urgencia | D-16 · D-17 · D-18 |

Estado: 🔴 abierta y bloqueante · 🟡 abierta · ⚪ propuesta hecha, falta confirmar

---

## 🔴 D-01 — ¿Quién es el tenant: el sostenedor o el establecimiento?

**Por qué importa.** Cambia el modelo de permisos completo. Un sostenedor con 12 colegios
es un usuario que ve 12 RBD y necesita vistas consolidadas, límites por colegio y
probablemente roles distintos por establecimiento. Si el tenant es el establecimiento, ese
mismo sostenedor son 12 cuentas separadas sin visión agregada.

También cambia el particionado, la política de RLS y el modelo comercial (¿se cobra por
colegio o por sostenedor?).

**Qué hice mientras tanto.** No la resolví. `20-modelo-de-datos.md` §1 modela la
ambigüedad: `TENANT` es entidad propia con un `scope` (`SOSTENEDOR` | `ESTABLECIMIENTO`) y
una tabla puente `TENANT_ESTABLECIMIENTO`. Todo el sistema referencia `tenant_id`, nunca
`rbd` directo. Con eso las dos lecturas funcionan.

**Lo que hace falta.** Confirmar con Numerus a quién le venden y a quién le dan la cuenta.

**Costo de decidir tarde.** Bajo si se decide antes de la primera migración. Alto después:
migrar el modelo de permisos de un sistema con 850 tenants en producción es un proyecto.

---

**Nota (2026-10-22) — el selector del prototipo no cierra esta decisión.** La revisión del
CEO del 19-oct pide un selector de dos niveles en ambas áreas: sostenedor (nombre + RUT) y
colegio ("RBD - Nombre colegio"). El prototipo web lo implementa como **filtro de
presentación sobre datos de demostración** (`apps/web/src/lib/tenant.ts`, `lib/cartera.ts`).
Agrupar colegios bajo sostenedores en la UI no define la unidad de tenancy ni el modelo de
permisos: sigue abierto.

## 🔴 D-02 — Catálogo de roles y permisos

**Por qué importa.** Los mockups nombran exactamente dos roles: **Administrador** y
**Auditor**. El presupuesto cotiza un módulo de Identidad con `Usuario / Rol / Permiso /
Sesión` (60 h), pero no lista los roles.

Preguntas abiertas:

- ¿Hay un rol **Director** o **Sostenedor** que solo lee lo suyo?
- ¿Hay un rol **Contador** que solo ve vouchers?
- ¿Numerus tiene un rol de **soporte** con acceso transversal? Si sí, ¿cómo se registra
  ese acceso sin romper la regla #7?
- La regla #6 dice que la conciliación la firma un **Auditor**. ¿Ese Auditor es de
  Numerus o del colegio? Es una diferencia de responsabilidad legal, no de permisos.

**Recomendación.** Nunca chequear rol en el código, siempre permiso (`recurso.accion`).
Así agregar un rol nuevo es una fila, no un despliegue.

---

## 🔴 D-03 — "Conciliación automática" vs. "sin veredicto automático"

**El conflicto.** El Excel dice literalmente que el dashboard muestra `calculated_amount`
junto a `official_amount` *"sin veredicto automático del sistema"*, dejando la decisión de
reclamar al colegio. Los mockups muestran conciliación automática ("27 colegios
conciliados automáticamente"), un estado "Discrepancia" asignado por el sistema, y
tolerancias configurables en UF que disparan ese estado.

Son dos posturas distintas frente a la **responsabilidad legal del producto**.

**Propuesta (ya incorporada como regla inviolable #6).** Mantener el principio del Excel y
reencuadrar: el sistema **no dictamina**, **clasifica** (dentro / fuera de tolerancia) y
**evidencia**. La aprobación de una conciliación la firma siempre un humano con rol
Auditor, y queda en el log inmutable.

Consecuencias ya aplicadas: `RECONCILIATION.classification` usa
`DENTRO_TOLERANCIA` / `FUERA_TOLERANCIA`, `approved_by` es obligatorio, y en la UI no se
escribe "conciliado automáticamente".

**Lo que falta.** Que el CEO lo confirme. Es su decisión, no mía — condiciona el modelo de
dominio entero y la exposición legal de Numerus.

---

## 🟡 D-04 — Moneda de cálculo y política de conversión a UF

**Por qué importa.** Los mockups muestran **todo en UF**. El Excel razona **todo en CLP**.
Las subvenciones se expresan legalmente en **USE**. Son tres unidades y hoy no está dicho
en cuál se calcula ni en cuál se guarda.

Preguntas:

1. ¿En qué unidad opera el motor? (Propuesta: **CLP**, que es la unidad en que el Estado
   paga; UF solo como presentación.)
2. ¿Con qué **fecha** de UF se convierte? ¿La del último día del periodo, la de la fecha
   de pago, la del día de consulta? Un dashboard cuyo número cambia según el día en que
   lo abrís es indefendible en una auditoría.
3. ¿La UF usada queda **congelada** en el resultado? (Propuesta: sí —
   `CALCULATION_RESULT.uf_valor_usado` y `uf_fecha` ya están en el modelo.)
4. ¿Qué pasa si la fuente de la serie UF no responde? ¿Se bloquea el cálculo o se usa el
   último valor conocido marcándolo?

**Recomendación.** Calcular en CLP con `NUMERIC`, guardar el resultado en CLP, y convertir
a UF solo para presentación **congelando el valor y la fecha usados**. Un monto legal no
puede depender de cuándo se miró la pantalla.

---

## 🔴 D-05 — Catálogo oficial de fórmulas legales · **el bloqueante duro**

**Qué falta.** Las fórmulas, factores y vigencias de:

- **USE Art. 9** — subvención base por nivel y modalidad
- **USE Art. 7**
- **SEP** por tramo y clasificación (prioritario / preferente)
- **PIE**
- **FICOM** — incluido el descuento por copago
- **Subvención regular**

Con fuente oficial, fecha de vigencia y reajustes históricos.

**Por qué es el bloqueante.** Sin esto no hay motor, y por lo tanto no hay producto. En la
planilla esta actividad está **delegada a Numerus con 0 horas** — es decir, nadie la tiene
asignada. Es lo único de esta lista que no se puede destrabar internamente.

**Regla mientras tanto (`CLAUDE.md` §6.3).** No se inventa ningún valor, ni "de ejemplo",
ni en un test. Se define la interfaz y se lanza `PendingLegalRuleError`. Ya está
implementado en `apps/engine/src/numerusnexos_engine/errors.py`.

**Nota de alcance.** El Excel solo cubre USE Art. 9 + Art. 7 y SEP. PIE, FICOM y
subvención regular aparecen en los mockups y **no están cotizados** — cada una es una
cadena de reglas legales nueva.

---

## 🟡 D-06 — La tolerancia, ¿es absoluta en UF o relativa en porcentaje?

**Dónde salta.** El mockup de SIGE configura "tolerancia de diferencia = `0,50` **UF**".
En la misma pantalla, RBD 18204 muestra monto SIGE `942,10` contra monto calculado
`918,40` — una diferencia de **23,70 UF** — y la etiqueta dice `Diferencia 0,24 UF`.

Los números no cuadran. `23,70 / 942,10 ≈ 2,5%`; tampoco da 0,24. O la etiqueta es un
porcentaje mal rotulado, o es un error de maqueta.

**Preguntas.**

1. ¿Absoluta (UF) o relativa (%)? Con 0,50 UF fijos, un colegio de 200 alumnos y uno de
   2.000 tienen tolerancias efectivas radicalmente distintas.
2. ¿La tolerancia es global, por tenant, o por tipo de subvención?
3. Cambiarla, ¿reclasifica conciliaciones pasadas? (Propuesta: **no**. Ya está en el
   modelo como `tolerance_version_id` versionada.)

**Recomendación.** Relativa con piso absoluto: `max(0,5 UF, 0,5% del monto)`. Cubre los
dos extremos de la cartera. Pero es decisión de negocio, no técnica.

---

## 🟡 D-07 — Estrategia de particionado

**El problema.** El Excel dice "particionado por `tenant_id`". Con 850–1.200 tenants, el
particionado **por lista** sobre `tenant_id` da 1.200 particiones por tabla. El planner de
Postgres se degrada bastante antes de ese número, y `result_trace_step` va a ser la tabla
más grande del sistema.

**Opciones.**

| Opción | Pro | Contra |
|---|---|---|
| Lista por `tenant_id` | Aislamiento físico perfecto; `DROP PARTITION` para dar de baja un tenant | 1.200 particiones degradan el planner; DDL en cada alta |
| **Hash de `tenant_id`, 32–64 particiones** | Escala sin DDL por tenant; planner cómodo | No hay aislamiento físico por tenant |
| Hash de `tenant_id` + subpartición por periodo en las tablas grandes | Además da retención por periodo barata | Más complejo |

**Recomendación.** Hash en 32–64, con subpartición por periodo en `result_trace_step` y
`normalized_value`. **Pero hay que medirlo** con datos sintéticos a escala de 1.200 tenants
antes de congelarlo. El aislamiento lógico lo da RLS igual, en cualquiera de las tres.

---

## 🟡 D-08 — Estado del cálculo en el frontend: polling, SSE o WebSocket

**Por qué importa.** El Excel especifica **polling**. Con 30–50 jobs concurrentes en el
pico trimestral y cientos de usuarios mirando el progreso, polling escala mal y encarece
Cloud Run.

**Recomendación.** **SSE** (Server-Sent Events). Es unidireccional, que es exactamente el
caso de uso (el servidor empuja el progreso), funciona sobre HTTP sin infraestructura
adicional, y es mucho más barato que WebSocket en complejidad. Polling queda como fallback.

---

## 🟡 D-09 — Proyecciones: ¿modelo predictivo o simulador determinista?

**El problema.** El mockup muestra "MODELO V2.3" y "Confianza del modelo: 91%, basado en
11 meses de datos". **No existe tal modelo**, y nadie sabe cómo se calcularía ese 91%.
Publicar una cifra de confianza inventada en un producto cuya propuesta de valor es la
auditabilidad es un pasivo, no una funcionalidad.

**Recomendación fuerte: simulador determinista, no predicción estadística.**

- Los escenarios −5% / −10% son un caso particular de "cambiá un supuesto y mirá el
  impacto".
- Reusa el `GrantEngine` con los mismos factores versionados ⇒ es reproducible,
  explicable y auditable. Un modelo de regresión no es ninguna de las tres.
- Un escenario guardado es simplemente una ejecución con `is_simulation = true` — ya está
  en el modelo de datos.
- Elimina el KPI de confianza, que no se puede sostener.
- Y **ahorra construir un módulo predictivo entero** (~70 h en la estimación de
  `01-stack-y-presupuesto.md`).

**Lo que falta.** Que el CEO acepte perder el "91%" del mockup.

---

## 🟡 D-10 — El toggle Producción/QA de Numerus Finanzas

**El problema.** El mockup pone un `segmented` Producción / QA en la pantalla de
configuración de la integración. Cambiarlo por accidente manda **asientos contables reales
al entorno equivocado**, y un asiento enviado no se puede des-enviar.

**Opciones.** (a) Propiedad del ambiente de despliegue, sin control de UI —el ambiente QA
de NumerusNexos habla con el QA de Finanzas y punto. (b) Control de UI con confirmación
fuerte, permiso dedicado y registro en el log inmutable.

**Recomendación.** (a). Un interruptor que puede causar daño contable no debería vivir en
una pantalla de settings.

---

## 🟡 D-11 — Referencia legal de los justificativos médicos

**El problema.** El mockup de Elev dice que los justificativos médicos suman como
asistencia "según **Ley 21.719**". La 21.719 es la ley chilena de **protección de datos
personales** — no regula asistencia escolar. La cita está mal.

**Por qué importa.** Es una regla con **efecto directo sobre el monto**: si un
justificativo suma o no suma, cambia la asistencia media y por lo tanto la subvención.

**Lo que falta.** La norma MINEDUC correcta, su alcance exacto (qué justificativos, con
qué respaldo, hasta qué límite) y su vigencia. Va al catálogo de D-05.

**Nota relacionada.** Un justificativo médico es un **dato de salud de un menor** — dato
sensible bajo la 21.719 de verdad. Ver D-13.

---

## 🟡 D-12 — Alcance contratado

**El problema.** El presupuesto v2.0 cotiza 761 h para el motor de cálculo. Los mockups
implican al menos **seis módulos no cotizados** (PIE/FICOM/regular, auditoría y
discrepancias, proyecciones, voucher contable, dos integraciones, notificaciones) **más
todo el frontend**, que en la planilla está en **0 horas, delegado a Numerus**. Los 9
mockups *son* frontend.

La estimación completa está en `01-stack-y-presupuesto.md` §2.1: **~2.000 h** contra las
761 cotizadas.

**Lo que falta.** Definir qué se construye y bajo qué contrato, antes de escribir código
de producto. No es una decisión técnica pero bloquea la planificación técnica.

---

## 🟡 D-13 — Régimen de protección de datos personales

**El problema.** El sistema procesa **datos personales de menores de edad** (asistencia
individual), **clasificación socioeconómica** (alumnos prioritarios/preferentes SEP) y
potencialmente **datos de salud** (justificativos médicos). Los dos últimos son datos
sensibles.

La Ley 21.719 crea una agencia con potestad sancionatoria. **Hay que verificar con
asesoría legal** el régimen exacto aplicable y su fecha de entrada en vigencia.

**Qué hay que decidir desde el diseño, no después.**

- Base de licitud del tratamiento
- Minimización: ¿necesitamos asistencia individual o basta el agregado por RBD? — si basta
  el agregado, **la mitad del riesgo desaparece**
- Retención con borrado efectivo (choca con el log inmutable: hay que resolverlo)
- Cifrado en reposo y en tránsito
- Registro de accesos a datos personales
- Procedimiento ante solicitudes de titulares

**Es más barato ahora que después.** Y la tensión entre "borrado efectivo" y "log
append-only inmutable" hay que resolverla en el diseño, no en producción.

---

## 🟡 D-14 — Autenticación: propia o IdP

**Por qué importa.** El mockup asume login propio con 2FA. Si Numerus usa Google Workspace
o Microsoft Entra, delegar la autenticación ahorra el módulo entero de contraseñas,
recuperación y enrolamiento de 2FA — y es más seguro.

Preguntas: ¿los usuarios son empleados de Numerus, gente de los colegios, o ambos? Si son
ambos, probablemente haga falta soportar las dos vías.

---

## 🟡 D-15 — Retención y borrado

Sin definir: cuánto se guardan los archivos de `raw/`, los snapshots de `datasets/`, los
`result_trace_step` (la tabla más voluminosa), y los reportes generados (el mockup dice 90
días).

Choca con D-13 y con la regla #8. La reproducibilidad exige guardar; la protección de
datos exige borrar. La salida probable es **anonimizar el detalle individual pasado cierto
plazo, conservando el agregado y la traza del cálculo**, pero hay que diseñarla.

---

## ⚪ D-16 — Runtime de Python y entorno local

**Estado actual.** El proyecto declara `requires-python = ">=3.12"` (la versión del
runtime destino en Cloud Run). En la máquina de desarrollo hay Python **3.14.6** de
Homebrew —con `pyexpat` roto, lo que impide crear el venv— y **3.9.6** del sistema.

`make -C apps/engine venv` no corre todavía. `brew install python@3.12` resuelve las dos
cosas. Detalle completo en `apps/engine/README.md`.

**La decisión de fondo:** la versión exacta de Python y de Polars es parte del entorno de
cálculo, y por lo tanto de la reproducibilidad (regla #3). Hay que **pinnearla** y
registrarla en `EXECUTION_RULESET_BINDING.engine_runtime`, no dejarla flotar con lo que
tenga instalado la máquina.

---

## ⚪ D-17 — Modelo de facturación

El sub-nav de Configuración tiene una pestaña "Facturación" y no hay mockup. ¿NumerusNexos
se cobra por colegio activo, por sostenedor, por volumen de cálculos? Define si hace falta
medición de uso desde el día uno — instrumentarlo después es mucho más caro.

---

## ⚪ D-18 — Infraestructura GCP

En la planilla, la Etapa 1 está **delegada a Numerus con 0 horas**, con constancia de que
"Numerus debe proponer y diseñar la topología arquitectónica de acuerdo a sus
requerimientos y lineamientos".

Abierto: quién la levanta, en qué organización y proyecto GCP, qué entornos
(prod / QA / staging), dónde vive el state de Terraform, y quién administra los secretos
—en particular el certificado digital institucional de SIGE, que vence en dic 2026—.

---

## 🟡 D-19 — Fuente de la serie UF

Relacionada con D-04. Opciones: API del Banco Central (oficial, requiere credenciales) o
`mindicador.cl` (gratis, no oficial). Para un sistema con consecuencias financieras, la
fuente debería ser la oficial.

Falta además definir el comportamiento ante indisponibilidad: ¿se bloquea el cálculo o se
usa el último valor conocido marcándolo como tal?

---

## Decisiones ya cerradas en esta sesión

| # | Decisión | Resuelta |
|---|---|---|
| C-01 | Lenguaje del core | **NestJS + TypeScript** (confirmado, 31-jul-2026). Se descartó Spring Boot: Numerus no es casa Java |
| C-02 | Ubicación del monorepo | `~/Desktop/numerusnexusbeta`, repo git propio |
| C-03 | ORM | **Drizzle**, no Prisma — por particionado y RLS |
| C-04 | Aislamiento de tenant | JWT **+ Row-Level Security**, defensa en profundidad. Regla inviolable #7 |
| C-05 | Postura frente al veredicto | El sistema clasifica y evidencia; no dictamina. Regla #6 — **sujeta a D-03** |
| C-06 | Tratamiento de fórmulas faltantes | `PendingLegalRuleError`, nunca un valor inventado. `CLAUDE.md` §6.3 |
| C-07 | Config del motor de promedios | Versionada con vigencia, igual que los factores — no es una preferencia de usuario |
