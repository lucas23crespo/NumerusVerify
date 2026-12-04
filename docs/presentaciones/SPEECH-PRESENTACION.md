# Guion de presentación — Planos de Numerus Verify

Acompaña a `docs/presentaciones/PRESENTACION-ARQUITECTURA.html`.
Duración objetivo: **20–25 minutos** + preguntas.

> **Cómo usar este guion.** No lo leas. Cada lámina tiene una *idea única* —
> si solo se quedan con esa frase, la lámina cumplió. Lo demás es apoyo.
> Las láminas de tabla son de referencia: se muestran, no se recitan.

---

## Antes de empezar

**Regla de oro de esta presentación:** no vienes a mostrar un dashboard bonito.
Vienes a explicar **por qué este producto se puede defender ante una auditoría**, y
qué decisiones necesitas que ellos tomen para poder construirlo.

Tres cosas que tienen que quedar dichas sí o sí, aunque te quedes sin tiempo:

1. **El catálogo de fórmulas legales (D-05) es el bloqueante duro.** Sin eso no hay motor.
2. **El alcance real es ~2.000 h, no 761.** Hay que decidir qué se construye.
3. **La postura frente al veredicto (D-03) la firma el CEO, no el sistema.**

Si esas tres salen de la reunión con una respuesta, la presentación fue un éxito
aunque no llegues a la Parte II.

**Setup:** abre el HTML en el navegador, pantalla completa (F11 / ⌃⌘F).
Navegas con `→` `←`, y con `M` abres el índice para saltar. El deck recuerda en qué
lámina quedaste, así que **presiona `Home` antes de empezar**.

---

## Apertura (portada) — 45 s

> «Esta semana no escribí código de producto. Escribí los planos.
> Lo que van a ver es la arquitectura de Numerus Verify y el sistema de diseño
> con que se construye la interfaz.
>
> Una sola idea antes de partir: en una herramienta de auditoría, **el valor no está
> en el número. Está en poder defender el número.** Si el sistema dice que a un colegio
> le faltan 23 UF y no puede explicar exactamente de dónde salió esa cifra, no sirve
> para reclamarle al Estado. Toda la arquitectura sale de ahí.»

*Transición:* «Son dos partes: arquitectura, y UI/UX.»

**Índice** — 15 s. No lo leas. Solo: «Trece láminas de arquitectura, doce de interfaz.»

---

# Parte I — Arquitectura

## A·01 — Qué construimos — 1,5 min

**Idea única:** el sistema calcula, clasifica y evidencia. **La decisión la firma una persona.**

> «Los colegios chilenos reciben SEP, PIE, FICOM y subvención regular. Las calcula el
> Estado sobre factores USE y asistencia media, y hoy **nadie las recalcula de forma
> independiente**. Ese es el negocio.
>
> Fíjense en los cuatro pasos: calcula, clasifica, evidencia, decide.
> El cuarto no es del sistema — y eso no es un detalle de redacción, es la postura
> legal del producto. Vuelvo a eso en la lámina 12.
>
> La escala: 850 colegios hoy, dimensionado para 1.200 en el pico trimestral,
> 30 a 50 cálculos concurrentes. No es un CRUD.»

## A·02 — Dos productos, un presupuesto — 2 min ⚠️ conversación incómoda

**Idea única:** el Excel y los mockups describen dos productos distintos. Hay que elegir.

> «Esta lámina es la conversación incómoda, y prefiero tenerla ahora que en el mes cuatro.
>
> El presupuesto cotiza un **motor de cálculo**: USE artículo 9 y 7, SEP, ingesta,
> validación, orquestación. 761 horas. Y con la infraestructura y **todo el frontend
> en cero horas**, delegados a Numerus.
>
> Los mockups muestran una **plataforma de auditoría**: además de ese motor, PIE, FICOM,
> subvención regular, auditorías, discrepancias, proyecciones, voucher contable,
> dos integraciones, notificaciones — y los nueve mockups *son* frontend.
>
> Estimado completo: cerca de 2.000 horas. Lo cotizado es el 38 % del producto que
> me mostraron.
>
> No lo digo como reclamo. Lo digo porque **cambia cómo se diseña**: si diseñara solo
> para las 761 horas, dentro de seis meses habría que romper el modelo para meter PIE.
> Lo que hice fue **diseñar para el producto completo y construir por fases**. Eso no
> cuesta más hoy y ahorra un rediseño después.»

*Pausa. Deja que respondan.* Si preguntan por plata: «Lo tengo desglosado en
`01-stack-y-presupuesto.md`; lo vemos aparte, hoy vengo a mostrar la técnica.»

## A·03 — Las ocho reglas inviolables — 2,5 min

**Idea única:** son ocho restricciones de diseño, no buenas intenciones. Cada una deja
una marca en el esquema.

No leas las ocho. Elige **tres** y explica bien:

> «Estas ocho reglas son el contrato del proyecto. Están escritas en `CLAUDE.md`, y
> cualquier decisión de implementación que las contradiga se para y se pregunta.
>
> Tres que quiero que se lleven:
>
> **Bloqueo estricto.** No se puede iniciar un cálculo con errores de validación
> pendientes. Sin excepciones, sin modo forzar. Si aparece un `--force` en un pull
> request, está mal — y eso es revisable en código, no una promesa.
>
> **Reproducibilidad total.** Un cálculo de julio de 2026 tiene que poder reejecutarse
> en 2031 y dar *exactamente* el mismo resultado. Eso prohíbe cosas concretas dentro
> del motor: nada de fecha actual, nada de aleatorio, nada de orden no determinista,
> y aritmética decimal exacta — nunca coma flotante en un monto.
>
> **Trazabilidad del cálculo.** Es el corazón. Todo monto tiene que poder abrirse y
> mostrar la cadena completa de reglas que lo produjo. Un paso de cálculo que no deja
> traza es un bug, no una optimización.
>
> Y el punto clave: **cada una de las ocho deja una marca concreta en el modelo de datos**.
> Si una tabla no la sostiene, la regla es decorativa. Eso lo van a ver en tres láminas más.»

## A·04 — El monorepo — 1,5 min

**Idea única:** tres aplicaciones, tipos compartidos una sola vez.

> «Tres aplicaciones. `web` en Next.js, `api` en NestJS, y el motor en Python con Polars.
>
> Dos decisiones que quiero justificar porque son caras de revertir:
>
> **Drizzle en vez de Prisma.** El modelo exige particionado por tenant y Row-Level
> Security en Postgres. Drizzle deja escribir SQL crudo donde importa; Prisma pelea con
> las dos cosas.
>
> **Python para el motor.** Está en el presupuesto y es la elección correcta: Polars para
> el volumen del pico. Pero el motivo de fondo es **Hypothesis** — testing basado en
> propiedades. Para fórmulas con consecuencia legal, en vez de diez casos de ejemplo
> generas miles de combinaciones y verificás invariantes: que el monto nunca sea
> negativo, que sea monótono respecto de la asistencia, que respete cotas. Eso encuentra
> los bugs que los ejemplos no encuentran.
>
> Y el monorepo existe por una razón práctica: los schemas de validación viven **una sola
> vez**, en `packages/shared`. Web y API no se pueden desincronizar.»

## A·05 — Topología de despliegue — 1,5 min

**Idea única:** el servicio HTTP y el motor de cálculo son procesos separados, a propósito.

> «Monolito modular en Cloud Run, más un Cloud Run Job aparte para el motor. Están
> separados a propósito: un cálculo de 1.200 colegios no puede correr dentro del
> proceso que atiende las peticiones web. Se dispara asíncrono por Cloud Tasks, con
> paralelismo acotado a 30–50.
>
> La base nunca está expuesta públicamente — va por VPC. Y todo se levanta con Terraform:
> nada de configuración hecha a mano en la consola de Google, porque eso no se puede
> reproducir ni auditar.»

*Si preguntan quién levanta la infra:* «Es la decisión D-18. En la planilla la Etapa 1
está delegada a Numerus con cero horas — hay que definir quién la toma.»

## A·06 — El camino del dato — 2 min

**Idea única:** el snapshot congelado en el paso 3 es lo que hace posible todo lo demás.

> «Cinco pasos, de un Excel a una conciliación firmada.
>
> **Ingesta.** Cuatro fuentes: carga manual, API propia, SIGE y Elev. Todas convergen a
> un área `raw/` inmutable. Y con hash del contenido: **subir dos veces el mismo archivo
> no duplica nada**.
>
> **Validación.** Acá vive el bloqueo estricto. Con errores bloqueantes pendientes,
> el cálculo no parte. El usuario puede corregir filas puntuales sin resubir el archivo,
> y cada corrección queda registrada con quién y cuándo.
>
> **Snapshot.** Este es el paso que quiero que se lleven. Antes de calcular, el motor
> congela los datos de entrada en un archivo Parquet inmutable, con hash. Desde ese
> momento, aunque los datos originales sigan cambiando, **ese cálculo ya no cambia**.
> Esa es la reproducibilidad, y sin este paso no existe.
>
> **Cálculo.** La cadena de reglas en orden: asistencia, subvención base, SEP, factores USE.
>
> **Conciliación.** Se contrasta contra lo que el Estado efectivamente pagó, se clasifica,
> y **la firma un humano**.
>
> Un detalle operativo que importa: distinguimos siempre *error de datos* —culpa del
> archivo, lo arregla el usuario— de *falla del sistema* —culpa nuestra, va a
> observabilidad y alerta—. Confundirlos hace que el usuario no sepa qué hacer y que
> nosotros no sepamos qué arreglar.»

## A·07 — Reproducibilidad — 1 min

**Idea única:** se congela el dato, las reglas *y* la versión del runtime.

> «Qué se congela exactamente: el snapshot con su hash, qué versión del conjunto de
> reglas se usó, qué configuración del motor, y hasta **qué versión de Python y de Polars**.
> Porque la versión del runtime también es parte del entorno de cálculo.
>
> Y a la derecha, la regla del dinero: `Money` en TypeScript, `Decimal` en Python,
> `NUMERIC` en Postgres. **Nunca un `float`.** Un `0.1 + 0.2` que da `0.30000000000000004`
> en un monto de subvención es un problema legal, no un problema de precisión.
>
> El redondeo también se declara y se traza — porque el redondeo cambia el resultado,
> y por lo tanto es parte de la cadena de reglas.
>
> Hay un test explícito para esto: misma entrada más mismos factores tiene que dar el
> mismo hash de salida.»

## A·08 — «¿Por qué este monto?» — 2,5 min ⭐ **la lámina más importante**

**Idea única:** el mockup muestra un número; el producto tiene que mostrar de dónde salió.

> «Si de toda la presentación se llevan una sola lámina, que sea esta.
>
> A la izquierda, lo que hay hoy en el mockup: `1.284,50 UF`. Y nada más.
> Un auditor no puede reclamarle al MINEDUC con eso. Un número sin respaldo no es
> evidencia, es una afirmación.
>
> A la derecha, lo que hace falta: la tabla `result_trace_step`. Cada paso del cálculo
> guardado con su orden, qué regla se aplicó, **qué versión exacta del factor**, qué
> valor entró, qué valor salió.
>
> Abajo ven cómo se vería. Paso 1: asistencia media, 94,2 %, y dice de dónde vino —
> SIGE, 21 de 21 días, sin corrección manual. Los pasos 2, 3 y 4 dicen *pendiente*,
> y esto es deliberado: **hoy no tenemos el catálogo oficial de fórmulas**, así que el
> motor lanza un error explícito en vez de inventar un valor.
>
> Esa es una regla del proyecto: no se inventa ningún número. Ni de ejemplo, ni "por
> ahora", ni en un test. Un valor plausible enterrado en el código es mucho más caro
> que un error que no compila.
>
> Y lo mejor: **la arquitectura ya lo permite**. El snapshot con hash y las versiones
> de factores append-only existen exactamente para esto. Solo falta exponerlo en pantalla.»

## A·09 — Los siete schemas — 1,5 min (lámina de referencia)

**Idea única:** cada schema existe para sostener una regla concreta.

> «Siete schemas. No los voy a leer — miren la tercera columna: **cada uno existe para
> sostener una regla**. `rules_versions` sostiene el append-only. `executions` sostiene
> la reproducibilidad. `results` sostiene la trazabilidad y el "sin veredicto".
>
> Dos convenciones que quiero destacar: **todo referencia `tenant_id`, jamás el RBD
> directo** — eso es lo que hace posible el aislamiento; y `NUMERIC` para todo monto.
>
> El modelo completo, con diagramas entidad-relación, está en `docs/20-modelo-de-datos.md`.
> Es una **propuesta**: no hay ni una migración escrita todavía, a propósito.»

## A·10 — Append-only — 1,5 min

**Idea única:** nada se edita. Cerrar una vigencia es insertar una fila.

> «Dos tablas del sistema no admiten `UPDATE` ni `DELETE`. Nunca.
>
> A la izquierda, los factores. Cuando cambia el valor de un factor USE, **no se edita
> la fila**: se inserta una versión nueva con su rango de vigencia. Así un cálculo de
> 2026 sigue usando el factor de 2026 para siempre. Un `EXCLUDE` impide vigencias
> solapadas, y un trigger rechaza cualquier `UPDATE`.
>
> A la derecha, el log de auditoría. Cada entrada guarda el hash de la anterior, así que
> la cadena completa se puede verificar: si alguien borra o altera una fila, la cadena
> se rompe y se nota.
>
> Y esto no depende de que el código se porte bien: **el rol de la aplicación en Postgres
> solo tiene permiso de `INSERT` y `SELECT`**. Que dependa de la disciplina del equipo
> no es una garantía.
>
> En un producto cuya propuesta de valor es la auditabilidad, un log editable invalida
> el producto entero.»

## A·11 — Aislamiento por tenant — 1,5 min

**Idea única:** el JWT solo no basta. RLS convierte un bug de query en un no-evento.

> «Tres capas. El JWT lleva el tenant en cada petición, y esa es la primera.
>
> Pero pregúntense qué pasa si a alguien se le olvida un `WHERE tenant_id` en una query.
> Y va a pasar: son cientos de queries. Con solo JWT, ese olvido **filtra datos de un
> colegio a otro**.
>
> Con Row-Level Security, la base de datos se niega a devolver la fila aunque la query
> esté mal escrita. Un bug de query deja de ser una filtración y pasa a ser un resultado
> vacío. Por eso son las dos cosas, no una.
>
> La tercera capa es el particionado. El presupuesto dice particionar por tenant, pero
> con 1.200 tenants una partición por colegio degrada el planner de Postgres. La
> propuesta es hash en 32 o 64 particiones — **pero hay que medirlo** con datos
> sintéticos antes de congelarlo. No lo doy por cerrado.»

## A·12 — Sin veredicto automático — 2 min ⚠️ decisión del CEO

**Idea única:** el sistema clasifica; no dictamina. Eso lo tiene que confirmar el CEO.

> «Acá hay una contradicción real entre el presupuesto y los mockups, y hay que zanjarla.
>
> El presupuesto dice, textualmente, que el dashboard muestra el monto calculado junto
> al monto oficial **sin veredicto automático del sistema**, y deja la decisión de
> reclamar al colegio.
>
> Los mockups dicen "27 colegios conciliados automáticamente", y muestran un estado
> "Discrepancia" que asigna el sistema.
>
> Son dos posturas distintas frente a la **responsabilidad legal del producto**.
> Si el sistema dice "el Estado pagó mal" y se equivoca, ¿quién responde?
>
> Mi propuesta —y la incorporé como regla #6 mientras tanto— es mantener el principio
> del presupuesto y reencuadrar: el sistema **no dictamina**, **clasifica** dentro o
> fuera de tolerancia, y **evidencia**. La aprobación siempre la firma un humano con
> rol Auditor, y eso queda en el log inmutable.
>
> En la práctica: en la interfaz nunca se escribe "conciliado automáticamente". Se
> escribe "clasificado dentro de tolerancia, pendiente de aprobación".
>
> **Esto no lo puedo decidir yo. Necesito que lo confirmen**, porque condiciona el
> modelo de dominio completo.»

## A·13 — Lo que bloquea — 2 min ⚠️ **el pedido concreto**

**Idea única:** hay tres cosas que ustedes tienen que destrabar. Sin ellas no avanzo.

> «Y esta es la lámina del pedido concreto.
>
> **D-05, el catálogo oficial de fórmulas legales.** Es el bloqueante duro. Necesito
> las fórmulas, factores y vigencias de USE artículo 9 y 7, SEP por tramo, PIE, FICOM y
> subvención regular — con fuente oficial y reajustes históricos. **Sin esto no hay
> motor, y sin motor no hay producto.** Y en la planilla esta actividad está delegada
> con cero horas, o sea que hoy no la tiene asignada nadie. Es lo único de esta lista
> que no se puede resolver internamente.
>
> **D-01, quién es el tenant: el sostenedor o el establecimiento.** Un sostenedor con
> doce colegios necesita vistas consolidadas y roles por establecimiento. Si el tenant
> es el establecimiento, ese mismo sostenedor son doce cuentas sin visión agregada.
> Cambia permisos, particionado y modelo comercial. **Mientras tanto el modelo soporta
> las dos lecturas**, así que no está bloqueado — pero decidirlo hoy es barato y
> decidirlo con 850 tenants en producción es un proyecto entero.
>
> **D-03** es la de la lámina anterior.
>
> Abajo dos más que quiero dejar planteadas: en qué moneda se calcula, y las
> proyecciones. Sobre eso último: el mockup dice "confianza del modelo 91 %". **Ese
> modelo no existe y nadie sabe cómo se calcularía ese número.** Publicar una cifra de
> confianza inventada en un producto de auditoría es un pasivo. Mi propuesta es
> reemplazarlo por un simulador determinista que reusa el mismo motor con los factores
> versionados: es reproducible, explicable, auditable — y ahorra construir un módulo
> predictivo completo.»

*Transición:* «Eso es la arquitectura. Ahora la interfaz.»

---

# Parte II — UI / UX

*Divider: 10 s.* «Cinco ideas: tokens semánticos, componentes accesibles, estados
que no dependan del color, cifras que alineen, y los estados que el mockup no tiene.»

## U·01 — Referencia, no fuente — 1,5 min ⚠️ manejar con cuidado

**Idea única:** los mockups son excelente referencia visual. El markup no se porta.

> «Primero lo importante: **los mockups son una muy buena maqueta**. La paleta ya está
> congelada, es idéntica en las nueve pantallas, y eso me ahorra un montón de decisiones.
> El look se conserva.
>
> Lo que no se porta es el **markup**. En el mockup la navegación son `div` con
> `cursor: pointer`. Eso no tiene rol, no tiene foco de teclado, no tiene orden de
> tabulación. Un `div` con puntero no es un botón.
>
> Al reconstruirlo sobre Radix —que es la base de shadcn/ui— la semántica y el foco
> vienen gratis. Copiar el HTML pierde justo lo que hay que ganar.
>
> Los números de abajo: nueve mockups, dieciocho variables de color, de las cuales
> **cinco no se usan en ninguna pantalla** — esas no las porto, un token sin uso es
> deuda. Y cero media queries: no hay una sola línea de responsive.»

## U·02 — Dos áreas, dos shells — 1 min

**Idea única:** el portal del cliente y la consola de Numerus son dos aplicaciones, no dos secciones.

> «La aplicación tiene dos áreas y **no son la misma con secciones distintas**.
>
> El Portal Cliente lo usa el sostenedor: ve lo suyo, con su contexto de tenant.
> La Consola la usa el equipo de Numerus: lee toda la cartera por definición, así que
> ni siquiera tiene contexto de tenant.
>
> Los mockups ya las distinguen con badge y breadcrumb distintos. La consecuencia
> técnica es que **no se mezclan los árboles de navegación**: "Factores Maestros" no
> puede quedar a un click de un usuario de colegio. Y cuando exista autenticación, el
> control de rol va en un solo archivo, no repartido por pantalla.»

## U·03 — Mapa de navegación — 1,5 min (lámina de referencia)

**Idea única:** de 15 destinos de navegación, hay mockup de 9. Faltan seis y son sustanciales.

> «A la izquierda la navegación canónica. Los mockups tienen dos variantes de sidebar
> distintas; la que uso es la única que da destino a las dos pantallas que sí existen.
>
> A la derecha, lo que falta. Auditorías no es una pantalla: es un módulo. Discrepancias
> es un flujo de trabajo con estados, responsables y SLA. Y la última fila —el detalle
> de un cálculo, el "¿por qué este monto?"— **no tiene mockup ni siquiera destino de
> navegación**, y es la pantalla más importante del producto.
>
> Falta además todo el chrome: menú de usuario, selector de tenant, centro de
> notificaciones, búsqueda global.»

## U·04 — De pintura a rol — 1,5 min

**Idea única:** los tokens nombran intención, no color.

> «Esta es la decisión técnica central del sistema de diseño.
>
> Los mockups tienen tokens de **pintura**: `--blue-black`, `--celeste`, `--durazno`.
> Describen el color. El problema aparece el día que pidan modo claro: hay que tocar
> cada componente que los usa.
>
> Los tokens del sistema nombran **rol**: `--color-surface`, `--color-state-error`.
> Describen la intención. El tema cambia el valor; el componente no se entera.
>
> Y no es hipotético — **este deck está pintado con los tokens reales de Numerus Verify**.
> Si cambian el tema del sistema operativo, la presentación cambia de tema, y ningún
> valor está escrito dos veces.»

*Truco opcional:* si sabes cómo cambiar el tema del sistema rápido, hazlo acá en vivo. Es efectivo.

## U·05 — La receta de estado — 1 min

**Idea única:** 18 colores sueltos son en realidad una fórmula con tres alfas.

> «Miren el patrón de la izquierda. En las nueve pantallas, **todo estado se pinta igual**:
> el color del token para el texto, el mismo token al 14–18 % de fondo, y al 25–40 %
> de borde.
>
> Nadie lo escribió en ningún lado del mockup, pero se cumple sin excepción. Entonces no
> son dieciocho colores sueltos: es **una receta parametrizada por token**. Se define una
> vez y cada estado nuevo es una línea, no un componente nuevo.»

## U·06 — El contrato de temas — 1 min

**Idea única:** entre claro y oscuro solo cambian superficie y texto. Marca y estados, nunca.

> «Y acá la regla que hace que el modo claro sea posible: **solo dos familias de token
> cambian de tema** — superficie y texto. La marca, las series de gráficos y los colores
> de estado son **idénticos en los dos**.
>
> El motivo no es estético. Un verde "conforme" tiene que ser el mismo verde en ambos
> temas, o dos personas leyendo la misma cifra en pantallas distintas no están leyendo
> la misma cifra.
>
> El corolario práctico está abajo: nunca se escribe un `text-white/40`. Eso solo existe
> en el tema oscuro y en el claro desaparece. Siempre un token de rol.»

## U·07 — Una familia, cifras tabulares — 2 min

**Idea única:** todo dato se distingue del texto — y eso lo dan las cifras tabulares, no una segunda fuente.

> «Una regla implícita que los mockups cumplen en las nueve pantallas sin decirlo nunca:
> **todo dato se distingue del texto**. RBD, montos, fechas, porcentajes.
>
> Lo que cambié es *cómo* se distingue. El mockup usa una monoespaciada. Pero de una mono
> este producto usaba una sola cosa: **que la columna de montos cuadre**.
>
> Miren la derecha. Arriba, cifras proporcionales: el `1` es angosto, el `0` es ancho,
> y la columna de dinero no alinea. Abajo, la misma fuente con `tabular-nums`:
> todos los dígitos miden lo mismo. Eso es lo que hacía falta — y se consigue sin
> descargar una segunda familia tipográfica.
>
> Sobre la familia: es San Francisco, la de Apple, tomada del sistema. **No se auto-hospeda
> porque la licencia de Apple no lo permite** — servirla como webfont en un producto
> comercial es una infracción. El sistema la entrega gratis en Mac y iPhone, y fuera de
> Apple cae en Inter, que es lo más cercano con licencia abierta.»

## U·08 — Superficie y radios — 1 min

**Idea única:** una sola definición de superficie, y cuatro radios en vez de nueve.

> «`.glass` es la superficie del sistema: un gradiente muy sutil, un borde de 8 % de
> blanco, radio 18, y desenfoque de fondo. Una sola definición para las tarjetas de KPI,
> los paneles, el sub-nav y la zona de carga. Vive **una vez**, en la variante base de
> `Card`, y ningún componente la reimplementa.
>
> No hay elevación clásica en este diseño: no hay sombras. Solo *glow* de color.
>
> Y a la derecha: el mockup usa nueve radios distintos, pero son **cuatro escalones
> reales** — cápsula, tarjeta, control, micro. Lo mismo con la tipografía: hay tamaños
> de 13,5 y 12,5 px que son ruido de maqueta hecha a mano. Nadie distingue 13,5 de 13.
> Al portar se normalizan.»

## U·09 — Nunca solo color — 1,5 min

**Idea única:** un estado que solo se distingue por color no se distingue.

> «Este es el problema de accesibilidad más concreto del mockup, y es fácil de arreglar.
>
> A la izquierda, "Conciliado" y "Discrepancia" se distinguen por el tono y por un punto
> de seis píxeles. Para una persona con deuteranopía —que es cerca del 6 % de los hombres—
> **esas dos filas son la misma fila**. Y estamos hablando de plata.
>
> La solución no es rediseñar: el texto ya está ahí. **Falta el ícono.** Cada estado se
> define como una terna: ícono, etiqueta y color. Los tres, siempre.
>
> La tabla de abajo es el resto de la deuda: contraste sin verificar —hay texto al 28 %
> de blanco en 10 píxeles, que está muy por debajo del mínimo—, sin foco de teclado
> salvo en los inputs, sin semántica ARIA, sin `prefers-reduced-motion`, y cero
> responsive.
>
> Nada de esto es crítica al mockup. Es el trabajo que falta, y no es opcional.»

## U·10 — Nueve presentaciones, tres primitivas — 1,5 min

**Idea única:** colapsar antes de construir. Y decir qué sí hay que construir.

> «Este es el trabajo de sistema de diseño en una lámina.
>
> El mockup tiene seis cosas que se ven distinto: pills de escenario, botones de formato,
> tarjetas de tipo de reporte, segmentados, toggles de período. **Son todos el mismo
> componente**: elegir una opción de un grupo. Se construyen una vez, con presentaciones
> distintas.
>
> En total: nueve presentaciones que colapsan en **tres primitivas reales** —
> seleccionable, superficie, y fila etiqueta/valor.
>
> Pero ojo con lo de abajo, porque es lo contrario: hay tres cosas que **sí** hay que
> construir de verdad. La tabla de datos con TanStack, porque 1.200 filas con filtros y
> orden no las aguanta una tabla hecha a mano. La zona de carga con subida **reanudable**,
> porque un colegio con mal internet no puede perder 18 MB al 64 %. Y el gráfico de
> proyecciones con banda de escenario, que ninguna librería estándar hace cómodo.»

## U·11 — Vacío, carga y error — 1,5 min

**Idea única:** los mockups muestran el camino feliz. Los otros caminos son la mayor parte del trabajo.

> «Las nueve pantallas del mockup muestran **solo el camino feliz, con datos perfectos**.
>
> Cada una necesita además tres estados. Y no son genéricos: miren la fila de SIGE.
> El estado de error no es "algo salió mal", es **certificado digital vencido** — y el
> certificado vence en diciembre de 2026, así que va a pasar. Necesita su propia pantalla
> con su propio flujo de renovación.
>
> Lo mismo en Finanzas: cuentas sin mapear tienen que **bloquear el envío**, no fallar
> después. Y en Home: un colegio nuevo sin historia no puede ver una tabla vacía.
>
> Más los transversales: sin permiso, sesión expirada a mitad de un formulario, offline.
>
> **Esto es la mayor parte del trabajo real de frontend**, y en la planilla la etapa de
> frontend está en cero horas.»

## U·12 — La pantalla que falta — 1,5 min

**Idea única:** lo que falta no es decoración. Es el producto.

> «Y cierro la parte de interfaz con las cinco cosas que faltan y que **son** el producto.
>
> La primera ya la vimos: el detalle del cálculo. Sin mockup y sin destino de navegación.
>
> La segunda es la que más valor comercial tiene: **el flujo real de discrepancias**.
> Hoy son etiquetas de color. Un flujo de verdad necesita asignar un responsable,
> estados, plazos, comentarios, evidencia adjunta, y resolución con motivo. Y el cierre
> natural del producto: **generar el paquete de reclamo al MINEDUC** con toda la
> evidencia ya armada. Ahí está el retorno que le venden al colegio — no en el dashboard.
>
> Y la última, que es chica y me importa: el "SYNC EN VIVO" del sidebar hoy es
> decorativo. Tiene que ser un indicador real por fuente, con antigüedad, y avisar
> cuando un indicador se está calculando sobre datos rancios.
> **Un dashboard que miente sobre su frescura es peor que no tenerlo.**»

---

## Cierre — 1 min

> «El siguiente paso, en orden.
>
> Uno: zanjar la postura frente al veredicto. Es decisión de ustedes y condiciona todo.
> Dos: definir el alcance que se construye y bajo qué contrato.
> Tres: conseguir el catálogo de fórmulas legales, que es el bloqueante duro.
> Cuatro: cerrar quién es el tenant y en qué moneda se calcula.
>
> **Y recién ahí se escribe la primera migración.** Todo lo que les mostré hoy es diseño,
> y el diseño es lo barato de cambiar. Una vez que hay 850 colegios en producción, no.
>
> Todo esto está documentado en el repositorio: `CLAUDE.md` tiene las reglas y el glosario,
> y `docs/30-decisiones-pendientes.md` tiene las diecinueve decisiones abiertas con su
> urgencia y su costo de decidir tarde.
>
> ¿Preguntas?»

---

## Preguntas que te van a hacer — prepara estas

**«¿Por qué no empezamos a programar de una vez?»**
> «Ya hay código: el esqueleto de las tres aplicaciones compila y los tests corren.
> Lo que no hay es lógica de negocio, porque escribir el motor sin el catálogo de
> fórmulas significa inventar valores, y un valor inventado en un motor de subvenciones
> es un pasivo legal. Lo que sí puedo avanzar en paralelo, sin bloqueo: el shell de la
> aplicación, el sistema de diseño, la ingesta y la validación. Eso no depende de D-05.»

**«¿Es mucho más caro hacerlo así de riguroso?»**
> «La rigurosidad está concentrada en tres lugares: decimales exactos, append-only y
> la tabla de traza. Los tres son decisiones de modelo, no de esfuerzo — cuestan
> lo mismo hoy y son carísimas de retrofitear. La traza es la única que agrega volumen
> de datos, y es literalmente la funcionalidad que vende el producto.»

**«El CEO quiere el 91 % de confianza en Proyecciones.»**
> «Entiendo que se ve bien en una demo. El problema es que ese número no se puede
> defender: si un colegio pregunta cómo se calculó, no hay respuesta. En un producto
> de auditoría eso es un riesgo, no una funcionalidad. Lo que propongo entrega lo mismo
> visualmente —escenarios, bandas, proyección— pero cada número es explicable, porque
> sale del mismo motor con los mismos factores versionados. Y ahorra construir un módulo
> predictivo completo.»

**«¿No estás sobre-diseñando para 850 colegios?»**
> «Nada de esto es por escala: es por auditabilidad. La misma arquitectura sería
> necesaria con 50 colegios. Lo único que sí es por escala es el particionado y la
> virtualización de tablas, y ambas cosas están dimensionadas para 1.200, que es el
> número que ustedes me dieron.»

**«¿Cuándo vemos algo funcionando?»**
> «Pantallas navegables con el sistema de diseño y datos de prueba: eso lo puedo tener
> pronto y no depende de ninguna decisión pendiente. Un cálculo real depende del catálogo
> de fórmulas. Son dos hilos independientes y conviene lanzar los dos.»

**«¿Y si al final el tenant resulta ser el sostenedor?»**
> «No pasa nada, y es a propósito: el modelo ya tiene `tenant` como entidad propia con
> un campo que dice qué representa, y una tabla puente. Las dos lecturas funcionan hoy.
> Lo que sí quiero es decidirlo antes de la primera migración.»

---

## Notas de entrega

- **Ritmo.** Las láminas A·08, A·13 y U·09 llevan pausa después. Son las que tienen que
  quedar sonando.
- **No te disculpes** por la brecha de alcance. Es un hallazgo del análisis, no un error
  tuyo. Preséntalo como información que ellos necesitan para decidir.
- **Los mockups son buenos y hay que decirlo.** Si la Parte II suena a lista de defectos,
  se pone defensivo quien los hizo. Enmarca todo como "esto es el trabajo que falta",
  no como "esto está mal".
- **Si te quedan 10 minutos en vez de 25:** portada → A·01 → A·02 → A·03 → A·08 → A·13 →
  U·01 → U·09 → U·12 → cierre. Con `M` saltas directo.
- **Si preguntan algo que no sabes:** «Está en decisiones pendientes, déjame confirmarlo
  antes de responder.» En este proyecto, preguntar es más barato que asumir — y decirlo
  en voz alta refuerza exactamente el mensaje de la presentación.
