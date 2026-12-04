# Guion — CSS del dashboard (BEM + SCSS)

Acompaña a `docs/presentaciones/PRESENTACION-CSS.html` (14 láminas).
Duración objetivo: **10–12 minutos** + preguntas.

> **Qué es esta presentación.** La convención de CSS con la que vamos a escribir el
> dashboard en Angular. No es teoría de BEM: es **cómo se escribe un `.scss` en este
> repositorio**, para que cualquiera abra un archivo de otro y lo lea igual que el suyo.

> **Cómo usar el guion.** No lo leas. Cada lámina tiene una *idea única*. Las láminas de
> código se señalan y se explican; no se recitan línea por línea salvo la S·11, que
> justamente es para eso.

**Setup:** abrí el HTML, pantalla completa (F11 / ⌃⌘F). `→` `←` para navegar, `M` para el
índice. **Apretá `Home` antes de empezar** — el deck recuerda dónde quedaste.

---

## Antes de empezar

Tres frases que tienen que quedar dichas sí o sí, aunque te quedes sin tiempo:

1. **Un componente Angular = un bloque BEM.** Un `.scss`, un selector de primer nivel.
2. **Todo valor que se repite sale de un token**, nunca un hex suelto.
3. **Ni `!important`, ni `::ng-deep`, ni `#id`.** Los tres son síntoma, no solución.

Si el equipo se lleva eso, el resto se corrige solo en la revisión de código.

---

## Apertura (portada) — 30 s

> «Diez minutos sobre cómo vamos a escribir el CSS del dashboard.
>
> Tres piezas: **BEM** para nombrar las clases, **SCSS** para escribirlas sin repetirnos,
> y **design tokens** para que los valores vivan en un solo lugar.
>
> La idea no es que sepan BEM de memoria. Es que cuando abran el `.scss` de un componente
> que no escribieron, lo entiendan sin preguntar.»

**Índice** — 10 s. «Seis láminas de nomenclatura, seis de organización.»

---

## S·01 — Sin estándar — 1 min

**Idea única:** el CSS no se pudre de golpe, se pudre en capas.

> «Esto no es un ejemplo inventado, es la historia de cualquier proyecto sin convención.
>
> Mes uno: una clase limpia. Mes tres, alguien necesita un estilo puntual, no encuentra
> dónde ponerlo, y escribe un selector por posición: `div > span:nth-child(2)`. Mes
> cinco, ese selector le gana a otro y aparece el `!important`. Mes siete, **nadie se
> anima a borrar una clase** porque no sabe qué depende de ella.
>
> Fijate que ninguno de esos pasos es una mala decisión aislada. Cada uno es razonable
> en su momento. El problema es que no había una regla que dijera dónde va cada cosa.
>
> BEM da esa regla, y es una sola: **el nombre de la clase ya te dice qué es y de qué
> depende**, sin abrir el HTML.»

## S·02 — BEM en tres piezas — 1,5 min

**Idea única:** bloque, elemento, modificador. Y nunca un elemento dentro de otro.

> «Miren el nombre grande: `kpi-card__value--alert`. Tiene las tres piezas.
>
> **Bloque** es el componente: `kpi-card`. Tiene sentido por sí solo, se puede mover a
> otra pantalla.
>
> **Elemento** es una parte que no vive fuera del bloque: `__value`. El valor de un KPI
> no significa nada suelto. Se conecta con **dos guiones bajos**.
>
> **Modificador** es una variante: `--alert`. Dos guiones medios. Y el modificador
> **siempre se suma**, nunca reemplaza: en el HTML va `class="kpi-card__value
> kpi-card__value--alert"`, las dos juntas.
>
> Y la regla que más se rompe, abajo: **un elemento nunca lleva otro elemento adentro.**
> `card__title__icon` no existe en BEM. Si un elemento se vuelve tan complejo que
> necesita sus propias partes, la respuesta correcta es que **ya es un bloque nuevo**.»

## S·03 — Un componente = un bloque — 1,5 min ⭐

**Idea única:** un archivo `.scss`, un selector de primer nivel.

> «Esta es la regla de oro del proyecto y ordena todo lo demás.
>
> **Cada componente Angular standalone es exactamente un bloque BEM.** El selector es
> `app-kpi-card`, y la clase raíz del template es `kpi-card` — sin repetir el prefijo,
> porque el elemento HTML ya lo lleva.
>
> Mirá los tres archivos juntos. El `.ts` declara el selector. El `.html` abre con la
> clase del bloque y todo lo de adentro es `kpi-card__algo`. Y el `.scss` tiene **un solo
> selector de primer nivel**, todo lo demás anidado con `&`.
>
> La consecuencia práctica es la que importa: si abrís un `.scss` de este repo y ves dos
> selectores de primer nivel, **algo está mal** — o hay dos bloques mezclados en un
> componente, o alguien está estilando a un hijo desde afuera. Es un error que se detecta
> de un vistazo, sin leer el contenido.»

## S·04 — El patrón `&__` / `&--` — 1,5 min

**Idea única:** SCSS solo abrevia la escritura; el CSS que sale es plano.

> «Izquierda, lo que escribimos. Derecha, lo que compila.
>
> El `&` se resuelve al selector del bloque, así que `&__icon` compila a
> `.status-badge__icon`. **El nombre del bloque se escribe una sola vez** — si mañana
> renombramos el componente, se cambia en un lugar.
>
> Pero lo importante está en la columna derecha, y es lo que más se malentiende de SCSS:
> **el anidamiento es de escritura, no de salida**. El CSS que llega al navegador es una
> lista plana de clases, todas con la misma especificidad, `0-1-0`.
>
> Y ahí está la respuesta a por qué nunca hace falta `!important`: si todos los selectores
> pesan igual, no hay peleas de especificidad que ganar. Cuando alguien necesita un
> `!important`, casi siempre es porque anidó de más y se fabricó un selector pesado.»

## S·05 — `:host` y la encapsulación — 2 min ⭐ **la que más problemas evita**

**Idea única:** el anfitrión existe en el DOM y por defecto es `inline`.

> «Esta lámina no está en la guía de BEM y es la que más horas les va a ahorrar.
>
> Cuando Angular renderiza un componente, **el elemento `<app-kpi-card>` queda en el
> DOM**. No desaparece. Y por defecto un elemento desconocido es `display: inline`.
>
> ¿Qué significa eso? Que ponés tres tarjetas en un grid, les das `width: 100%` adentro,
> y no funciona — porque entre el grid y tu `.kpi-card` hay un elemento inline que no
> respeta nada. Es de los bugs de layout más frustrantes de Angular porque el CSS que
> escribiste está bien; el problema está en un elemento que no escribiste.
>
> La solución es una línea, y es **obligatoria en todo componente**: `:host { display:
> block; }`, o `flex`, o `grid`, lo que corresponda. Primera línea del `.scss`.
>
> Abajo, las cuatro tarjetas:
>
> Angular ya **encapsula**: le pone un atributo único a cada elemento del componente, así
> que tu CSS no se filtra. Entonces alguien va a preguntar, con razón, **para qué BEM si
> Angular ya aísla**. La respuesta es que la encapsulación aísla *hacia afuera*, pero no
> ordena *hacia adentro*: un template de ochenta líneas con clases `.title`, `.row`,
> `.item` sigue siendo ilegible aunque nadie más lo vea.
>
> Y `::ng-deep` está prohibido. Perfora la encapsulación de otro componente y depende de
> su estructura interna — el día que ese componente cambie por dentro, tu estilo se rompe
> **en silencio**, sin error de compilación. Además está marcado como deprecado hace años.
>
> `:host-context()` sí, pero solo para el tema. No para que un padre reescriba a un hijo.»

## S·06 — Modificador vs. estado — 1,5 min

**Idea única:** quién decide el valor define cuál de los dos es.

> «Esta es la distinción que más se confunde, y tiene una prueba de una sola pregunta:
> **¿quién decide el valor?**
>
> Si lo decide **un `input()` del propio componente** — el `variant` de un botón — es un
> **modificador BEM**, con doble guion. Se fija cuando usás el componente y no cambia solo.
>
> Si lo decide **algo externo en tiempo de ejecución** — el Router, un signal, una
> validación — es una **clase de estado**, `is-` o `has-`. Cambia mientras el usuario
> interactúa.
>
> En el dashboard: `status-badge--danger` es modificador, lo decide quien usa el badge.
> `is-active` en la navegación lo decide `routerLinkActive`. `is-loading` en una fila de
> carga lo decide un signal.
>
> Y fijate el detalle de la última fila de la tabla: las clases de estado **no llevan el
> nombre del bloque** y se combinan con él. Por eso en SCSS van con `&.is-loading` —con
> punto, porque es otra clase sobre el mismo elemento— y no con `&--loading`.»

## S·07 — Bloques anidados — 1,5 min

**Idea única:** el padre nunca se mete adentro del hijo.

> «Cuando un `<app-button>` vive dentro de un `<app-filter-bar>`, **cada uno sigue siendo
> su propio bloque**. El botón no es un elemento de la barra.
>
> A la izquierda, el error: la barra le inventa una clase al botón,
> `filter-bar__clear-button`. Parece inofensivo y es exactamente el acoplamiento que
> queremos evitar: la barra pasa a depender de cómo está hecho el botón por dentro.
>
> A la derecha, lo correcto: el botón ya tiene su variante, y la barra solo usa los
> `input()` que el botón publica. **El padre consume el contrato del hijo, no lo perfora.**
>
> Abajo, los dos casos que siempre aparecen:
>
> **El espaciado alrededor del hijo** lo controla el padre, pero en *su propio elemento* —
> un `gap` en `filter-bar__actions`. Eso no es meterse adentro del botón, es acomodar el
> hueco donde el botón cae.
>
> Y si de verdad hay que variar algo interno del hijo, el hijo **publica una custom
> property** y el padre la fija. Las custom properties son nativas del DOM, así que
> atraviesan la encapsulación sin perforarla. Esa es la vía legítima, y es la razón por la
> que `::ng-deep` no hace falta nunca.»

## S·08 — `_tokens.scss` — 1,5 min

**Idea única:** custom properties, no variables de Sass.

> «Todos los valores que se repiten viven acá, en `:root`, y se consumen con `var()`.
>
> Fijate cómo están agrupados, porque el grupo importa: **marca**, **superficie y
> texto**, **estado**, **forma**, **espacio**. Y el comentario del segundo grupo: superficie
> y texto son los únicos que cambian con el tema. Los de estado son idénticos en claro y
> oscuro — un rojo de "fuera de tolerancia" tiene que ser el mismo rojo en los dos, o dos
> personas leyendo la misma cifra no están leyendo lo mismo.
>
> A la derecha, la decisión técnica: **custom properties, no `$variables` de Sass.**
>
> Una variable de Sass solo existe al compilar. Una vez que salió el CSS, ya no se puede
> cambiar sin recompilar. Una custom property existe **en runtime**: se puede sobreescribir
> en vivo. Por eso el tema claro es literalmente el bloque de abajo — cuatro líneas que
> redefinen superficie y texto, y nada más.
>
> Y además, al ser nativas del DOM, **atraviesan la encapsulación de Angular**: un
> componente consume `var(--color-primary)` aunque el token esté definido en el
> `styles.scss` global. Con una variable de Sass eso obligaría a importar el archivo en
> cada componente.
>
> La regla, abajo: si el valor se repite en más de un componente, es un token. Si es
> genuinamente único de ese bloque, un literal está bien. **No hay que crear un token por
> cada número que aparece una sola vez.**»

## S·09 — Estructura de `src/styles/` — 1 min

**Idea única:** lo global es global de verdad; lo demás va co-ubicado.

> «Izquierda: lo global, que se carga **una sola vez** desde `styles.scss`. Tokens, reset,
> tipografía y mixins. Y nada más.
>
> Derecha: el `.scss` de cada componente vive **al lado de su `.ts` y su `.html`**, que es
> lo que hace el CLI de Angular por defecto.
>
> La regla que importa: **`src/styles/` nunca tiene estilos de una feature.** Si algo se
> usa en una sola pantalla, va en el `.scss` de esa pantalla. En el momento en que
> aparece un `_dashboard.scss` en la carpeta global, empezamos a acumular CSS que nadie
> sabe si sigue en uso.
>
> Y abajo: **`@use`, nunca `@import`.** `@import` está deprecado en Sass y además duplica
> el contenido si dos archivos importan lo mismo. `@use` lo carga una vez y con espacio de
> nombres.»

## S·10 — Qué usamos de SCSS y qué no — 1,5 min

**Idea única:** usamos poco de SCSS, y es a propósito.

> «SCSS tiene muchísimas funciones. Nosotros usamos cuatro.
>
> **Sí:** el anidamiento con `&` para BEM —máximo dos niveles—, partials con `@use`, y
> mixins para dos cosas concretas: los breakpoints y los patrones de accesibilidad que se
> repiten, como `focus-ring` o `visually-hidden`.
>
> **No:** `$variables` para valores de diseño, por lo que vimos en la lámina de tokens.
> `@extend`, porque genera listas de selectores gigantes e impredecibles en el CSS de
> salida. Anidamiento de tres niveles o más — y ahí la señal es clara: si necesitás un
> tercer nivel, **el elemento del medio debería ser su propio bloque**. Y los tres
> clásicos: `!important`, `::ng-deep` e IDs.
>
> Abajo, el ejemplo del mixin de breakpoint. Los cortes se definen **en un solo archivo**,
> y los componentes escriben `@include mq.tablet`. Si mañana cambia el breakpoint de
> tablet, se cambia en un lugar en vez de buscar `48rem` en cuarenta archivos.»

## S·11 — Caso anotado: `kpi-card.scss` — 2 min ⭐

**Idea única:** así se ve un archivo real, con todo aplicado.

> «Y acá está todo junto, en un archivo real. Esta sí la vamos a leer.
>
> **Primera línea, `:host`**: display declarado, siempre.
>
> **El bloque**: padding y radio desde tokens, no `16px 24px`. Fijate `min-inline-size: 0`
> sin token — es un valor único de este bloque, no se va a repetir. Eso está bien, no todo
> tiene que ser token.
>
> **`&__label` y `&__value`**: los elementos. Y en el valor, `font-variant-numeric:
> tabular-nums`, porque todo dato tiene que alinear en columna.
>
> **`&--danger` adentro de `&__value`**: un modificador **de un elemento**, no del bloque.
> Compila a `.kpi-card__value--danger`. Ese es el segundo nivel de anidamiento, y es el
> último permitido.
>
> **`&--accent`**: modificador **del bloque**, decidido por un `input()`.
>
> **`&.is-stale`**: clase de estado, con punto, decidida por un signal. Es el caso de la
> lámina seis.
>
> Y eso es todo: dos niveles como máximo, cero `!important`, cero selectores de tipo, y
> todo valor repetible desde un token. **Cualquier `.scss` del proyecto tiene que poder
> leerse igual que este.**»

## S·12 — Anti-patrones y checklist — 1,5 min

**Idea única:** ocho puntos que se revisan en el PR.

> «La tabla de arriba son los seis errores que más vamos a ver, con el reemplazo al lado.
> No los leo — los van a reconocer cuando los cometan, que es el momento en que sirve.
>
> Señalo dos:
>
> `.filter-bar .app-button { background: red; }` — el padre estilando al hijo desde
> afuera. Es la lámina siete.
>
> `@import` en vez de `@use`. Ese es fácil de que se cuele porque hay mucho ejemplo viejo
> dando vueltas en internet.
>
> Y abajo, el checklist. **Ocho puntos, y se revisan en cada PR.** No es burocracia: son
> ocho cosas que se miran en treinta segundos y que evitan el `!important` del mes cinco
> que vimos en la primera lámina.»

---

## Cierre — 30 s

> «Resumen en tres frases:
>
> **Un componente Angular es un bloque BEM.** Un `.scss`, un selector de primer nivel.
>
> **Todo valor que se repite es un token.** Ningún hex suelto en un componente.
>
> **`!important`, `::ng-deep` e IDs no se usan.** Si aparece uno, es señal de que algo más
> arriba está mal, y eso es lo que hay que arreglar.
>
> Está todo escrito en `docs/CSS.md`, con más detalle que acá. ¿Preguntas?»

---

## Preguntas que te van a hacer

**«Si Angular ya encapsula los estilos, ¿para qué BEM?»**
> «Porque resuelven dos problemas distintos. La encapsulación evita que mi CSS afecte a
> otro componente — eso ya está resuelto y no lo tocamos. BEM resuelve que *dentro* de un
> mismo componente el CSS siga siendo legible cuando el template crece a ochenta líneas.
> Un archivo con `.title`, `.row`, `.item` está encapsulado y sigue siendo ilegible.»

**«¿No es mucho escribir `kpi-card__value` en vez de `value`?»**
> «Se escribe una vez y se lee cien. Y en SCSS ni siquiera lo escribís completo: ponés
> `&__value`. Lo que ganás es que en el HTML, viendo una clase suelta en medio de un
> template largo, ya sabés a qué bloque pertenece sin subir a buscar el contenedor.»

**«¿Y si necesito cambiar un estilo de una librería de terceros?»**
> «Ese es el único caso donde la regla se discute, y aun así `::ng-deep` es el último
> recurso. Primero: ¿la librería expone custom properties o inputs de tema? Casi todas las
> modernas sí. Segundo: estilos globales apuntados a las clases públicas de la librería,
> que están documentadas y son parte de su contrato. `::ng-deep` contra una clase interna
> es lo que se rompe en la próxima actualización.»

**«¿Cuándo un elemento pasa a ser un bloque nuevo?»**
> «La señal práctica: cuando querés escribir un segundo `__` o un tercer nivel de
> anidamiento. Y la conceptual: cuando esa pieza tendría sentido en otra pantalla. Si la
> podés imaginar fuera de su contenedor actual, es un bloque.»

**«¿Los tokens no deberían ser variables de Sass, que son más rápidas?»**
> «La diferencia de rendimiento es nula: las custom properties las resuelve el navegador
> nativamente. Lo que ganamos es que existen en runtime — el tema claro es redefinir cuatro
> valores, no recompilar — y que cruzan la encapsulación de Angular sin que cada componente
> tenga que importar nada.»

---

## Notas de entrega

- **Es una convención, no una propuesta.** El tono es "así lo escribimos", no "qué les
  parece si". Lo que sí se discute son los casos borde, y para eso están las preguntas.
- **Las tres que más rinden son S·03, S·05 y S·11.** Si el tiempo se acorta, sacá S·01,
  S·09 y S·10.
- **Ruta de 5 minutos:** portada → S·02 → S·03 → S·05 → S·11 → S·12.
- **S·05 vale la pena demostrarla** si tenés el proyecto abierto: sacá el
  `:host { display: block }` de un componente en un grid y mostrá cómo se rompe. Treinta
  segundos y no se olvida más.
- **Dejá el checklist a mano después** — pegalo en la plantilla de PR. Una convención que
  solo vive en una presentación se evapora en dos sprints.
