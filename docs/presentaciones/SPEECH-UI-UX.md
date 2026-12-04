# Guion — Planos de UI/UX de Numerus Verify

Acompaña a `docs/presentaciones/PRESENTACION-UI-UX.html` (21 láminas).
Duración objetivo: **15–20 minutos** + preguntas.

> **Qué es esta presentación.** No es un diagnóstico de lo que falta: es **el sistema con
> el que se ordena la interfaz del dashboard**. Cada lámina fija una regla y la muestra
> aplicada. Al terminar, cualquiera del equipo debería poder abrir un componente nuevo y
> saber qué color usar, qué tamaño, qué estados y cuándo está terminado.

> **Cómo usar el guion.** No lo leas. Cada lámina tiene una *idea única*: si el otro se
> queda solo con esa frase, la lámina cumplió. Las láminas son casi puras demos — la
> explicación la ponés vos.

**Setup:** abrí el HTML en el navegador, pantalla completa (F11 / ⌃⌘F).
`→` `←` para navegar, `M` para el índice. El deck recuerda dónde quedaste:
**apretá `Home` antes de empezar.**

---

## Apertura (portada) — 30 s

> «Esto son los planos de UI/UX del dashboard. Cinco partes: el proceso que sigo, el
> sistema visual, cómo se compone una pantalla, cinco componentes reales resueltos, y lo
> que siempre se olvida.
>
> La idea es que al final no quede a criterio de cada uno qué azul usar o cuántos estados
> tiene un botón. **Queda escrito.**»

**Índice** — 15 s. No lo leas: «Cinco partes, veintiuna láminas.»

---

# Parte I — El proceso

*Divider: 5 s.* «Cinco pasos, y el orden importa.»

## P·01 — El flujo en 5 pasos — 1,5 min

**Idea única:** el color va cuarto, no primero.

> «Entender, wireframe, tokens, componentes, prototipo.
>
> El orden no es decorativo. **El error más común es empezar por el color**: alguien
> abre Figma, elige un azul lindo y recién después se pregunta qué pantalla está
> haciendo. Acá el color aparece en el paso tres, cuando ya sabemos qué estructura
> tiene la pantalla.
>
> Dos notas específicas de este producto:
>
> En *entender*, lo que hay que entender es el dominio: qué es un RBD, por qué los montos
> van en UF, qué significa conciliar. Sin eso uno diseña una tabla genérica en vez de la
> tabla que este auditor necesita.
>
> Y en *prototipo*, validar **con 1.200 filas**, no con cinco. Casi todo se ve bien con
> cinco filas. Los problemas reales —el scroll, el filtro, la columna de montos que no
> alinea— aparecen recién con el volumen de verdad.»

---

# Parte II — Sistema visual

*Divider: 5 s.* «Color, tipografía, cifras y espaciado. Cuatro láminas.»

## V·01 — Paleta de colores — 2,5 min ⭐

**Idea única:** una escala para la marca; los semánticos son constantes y se componen con una receta.

> «Tres cosas en esta lámina.
>
> **Arriba: una escala, no un color.** Un solo azul no alcanza. Hace falta el claro para
> fondos, el base para acciones, el oscuro para texto sobre claro. Seis pasos: 50, 100,
> 300, 500 base, 700, 900. El 500 es el azul de marca, `#1E3FD4`.
>
> **En el medio: la paleta categórica.** Azul, celeste, ámbar, ember y ciruela. Cada
> familia con su claro, su base y su oscuro. Estas son las que pintan las series de los
> gráficos y categorizan paneles.
>
> **Abajo: los semánticos.** Conciliado, en revisión, fuera de tolerancia, en curso, sin
> dato. Y acá está la regla más importante de la lámina: **lo semántico es constante**.
> El color de "fuera de tolerancia" no cambia entre pantallas, ni entre el tema claro y
> el oscuro. Si el rojo de una discrepancia es distinto en el Home que en Reportes, el
> usuario deja de confiar en el color.
>
> Y lo último, el bloque de código: **no son cinco colores sueltos, es una receta**. El
> token pinta el texto, el mismo token al 14–18 % pinta el fondo y al 25–40 % el borde.
> Un estado nuevo mañana es una línea, no un componente nuevo.»

*Si preguntan por el modo claro:* «Del tema solo cambian dos familias: superficie y
texto. La marca y los estados no. Por eso los tokens se llaman por rol —`surface`,
`state-error`— y no por color.»

## V·02 — Tipografía — 2 min

**Idea única:** una sola familia; la jerarquía la dan el peso y el tamaño.

> «A la izquierda, la escala completa. H1, H2, dos pesos de body, caption, **data** y
> code.
>
> Es **una sola familia** para todo: San Francisco del sistema, con Inter de respaldo.
> La jerarquía la dan el peso y el tamaño, no el contraste entre dos tipografías. Meter
> una segunda fuente "para los títulos" suena bien y termina en dos familias que hay que
> mantener coordinadas para siempre.
>
> Fijate en la penúltima fila, `Data`: **RBD 25393 · 1.284,50 UF**. Todo dato tiene su
> propio rol tipográfico. No es otra fuente: es la misma con cifras tabulares, y lo veo
> en la lámina siguiente.
>
> La última, `Code`, es la única monoespaciada, y existe **solo para código real** —un
> nombre de token, un identificador—. Nunca para mostrar un monto.
>
> A la derecha, la escala usada junta en un panel real: eyebrow con el RBD y el periodo,
> H3 con el nombre del colegio, body, y el metadato con las cifras. Esa es la jerarquía
> que se repite en todo el dashboard.»

*Dato por si sale:* «SF no se auto-hospeda: la licencia de Apple no lo permite. El
sistema la entrega gratis en Mac y iPhone, e Inter cubre el resto.»

## V·03 — Cifras tabulares — 1,5 min ⭐

**Idea única:** en un producto de plata, la columna tiene que cuadrar.

> «Esta lámina es chica y es la más importante del sistema visual para este producto.
>
> Mirá las dos columnas. Son el mismo texto, la misma fuente, el mismo tamaño. La
> diferencia es una línea de CSS.
>
> A la izquierda, cifras proporcionales: el `1` es angosto, el `0` es ancho, y **la
> columna de montos no alinea**. A la derecha, con `tabular-nums`, todos los dígitos
> miden lo mismo y la coma decimal queda en la misma vertical en todas las filas.
>
> En un dashboard de subvenciones, donde alguien compara un monto calculado con un monto
> pagado en una tabla de mil doscientas filas, esto no es un detalle estético: es la
> diferencia entre poder escanear la columna y tener que leerla número por número.
>
> Y aplica a todo lo que sea dato: montos, RBD, fechas, porcentajes, números de voucher.»

## V·04 — Espaciado y radios — 1 min

**Idea única:** cuatro pasos de espacio y cuatro radios. No hay un quinto.

> «Espaciado en base 4: 4, 8, 16, 32. Todo lo que se separe en la interfaz usa uno de
> esos. Si algo necesita 13 píxeles, la respuesta es 16 o 8 — no 13.
>
> Y cuatro radios: micro 7 para tags, control 10 para botones e inputs, tarjeta 18 para
> paneles, y cápsula 20 para badges y pills.
>
> ¿Por qué importa? Porque un sistema con nueve radios distintos se ve casualmente
> desprolijo sin que nadie sepa por qué. Con cuatro, todo encaja solo.»

---

# Parte III — Composición

*Divider: 5 s.*

## C·01 — Átomo → Pantalla — 2 min ⭐

**Idea única:** los datos bajan, los eventos suben, y quien habla con la API es la pantalla.

> «La jerarquía, con piezas reales del dashboard.
>
> **Átomo**: el badge de estado. **Molécula**: un campo con su etiqueta. **Organismo**:
> la tarjeta de KPI, que ya junta varias piezas. **Shell**: el armazón de la aplicación,
> sidebar más contenido. **Pantalla**: el shell lleno con un caso concreto.
>
> Y abajo la regla que mantiene esto sano, que son tres frases:
>
> **Los datos bajan.** Un badge no sabe de dónde salió su estado: lo recibe.
> **Los eventos suben.** Cuando alguien hace click, el badge avisa hacia arriba; no
> decide qué pasa.
> **Quien llama a la API es la pantalla**, y nadie más.
>
> La consecuencia práctica es grande: si un endpoint cambia, se toca una capa, no
> cuarenta componentes. Y un componente se puede probar solo, sin servidor.»

## C·02 — Cómo se compone una pantalla — 1,5 min

**Idea única:** regiones fijas afuera, grilla de 12 columnas adentro.

> «Cuatro regiones. Sidebar de 252 fijo, topbar con breadcrumb y título, main, y una
> savebar al pie en las pantallas de configuración.
>
> Adentro del main, **grilla de 12 columnas con gap de 16**. Doce porque divide en 2, 3,
> 4 y 6: sirve para una fila de cuatro KPIs, para dos paneles, para tres tarjetas.
>
> El shell se monta una vez y no se vuelve a tocar. Cada pantalla solo llena el centro.
>
> Y lo de abajo: hay **dos shells, no uno**. El del portal del cliente, que ve lo suyo,
> y el de la consola interna, que ve toda la cartera. Misma grilla, distinta navegación.
> Se mantienen separados a propósito — no son dos secciones de la misma app.»

---

# Parte IV — Ejemplos

*Sin divider: entrás directo.* «Cinco componentes resueltos. Acá se ve el sistema aplicado.»

## E·01 — Button — 1,5 min

**Idea única:** un botón son seis estados, no uno.

> «Arriba, los estados: default, hover, active, **focus**, disabled y loading.
>
> El que más se olvida es el foco de teclado, y es el que hace que la aplicación se pueda
> usar sin mouse. No alcanza con el hover: son cosas distintas.
>
> Y el loading tiene una regla propia: el botón **se deshabilita mientras carga**, o el
> usuario lo aprieta tres veces y dispara tres cálculos.
>
> Abajo, las variantes: primario, ghost, success, warning y danger. Cada una tiene un
> significado, no es decoración.
>
> Y la regla del final: **un botón destructivo nunca es el primario de la pantalla.**
> "Eliminar" no compite visualmente con "Calcular".»

## E·02 — Input — 1,5 min

**Idea única:** el mensaje de error dice qué corregir.

> «Los mismos estados, aplicados a un campo: vacío con su placeholder, foco, con valor,
> error, deshabilitado, y con ícono.
>
> Mirá el de error. No dice "campo inválido". Dice **"el RBD es numérico y no lleva
> formato"**. Esa es la regla: el error explica qué corregir, no que algo está mal — eso
> el usuario ya lo sabe.
>
> Dos detalles del dominio: el RBD se muestra **sin formato**, `25393`, no `25.393`; y
> los campos con datos numéricos también llevan cifras tabulares.»

## E·03 — KpiCard — 1,5 min

**Idea única:** la superficie se define una vez y las variantes son un borde.

> «Tres variantes de la tarjeta de KPI: simple, con delta, y de alerta.
>
> Lo importante es que **las tres son la misma superficie**. `.glass` —el gradiente
> sutil, el borde tenue, el radio 18— se define **una sola vez** y ningún componente la
> reimplementa. Lo que cambia entre variantes es un borde superior de 2 píxeles.
>
> Y las reglas de la cifra: **la unidad nunca pesa igual que el número** —"184,3" grande,
> "K UF" chico y atenuado, o el ojo no sabe dónde mirar—. **El delta lleva signo y
> flecha**, no solo color: un 2,1 % en verde sin flecha es ambiguo si lo imprimís.»

## E·04 — Tabla de RBD — 2 min

**Idea única:** una tabla son tres estados, no una lista de filas.

> «Y acá está el ejemplo que mejor muestra qué significa "diseñar un componente".
>
> Una tabla no es una lista de filas. Son **tres pantallas**:
>
> **Cargando**: un esqueleto con la forma del contenido que viene. No un spinner al
> medio — el esqueleto le dice al usuario qué va a aparecer y evita que la pantalla
> salte cuando llegan los datos.
>
> **Vacío**: "sin cargas en este periodo". Explica la situación en vez de mostrar una
> tabla con encabezados y nada abajo.
>
> **Con datos**: la fila real. RBD en cifras tabulares, nombre, monto, y el estado como
> badge —con ícono, no solo color—. Fijate que la última fila dice "sin dato" con un
> guion: **un dato que no existe se muestra explícitamente**, no se deja en blanco, o
> parece un error de carga.
>
> Y lo de abajo: con 850 a 1.200 filas, **el orden, el filtro y la paginación se hacen en
> el servidor**. Traer todo y filtrar en el navegador no escala.»

## E·05 — Conciliación — 1,5 min

**Idea única:** todo el sistema junto en la pieza central del producto.

> «Todo junto, en la pieza que es el corazón del dashboard.
>
> Cada tarjeta tiene: identificación, badge de estado con ícono, las tres cifras
> —calculado, pagado, diferencia— en tabulares, el metadato, y una acción.
>
> Fijate en la diferencia de la segunda: **−23,70** en el color de error, con el signo
> explícito. Y que las dos tarjetas tienen **acciones distintas**: una dice "Aprobar",
> la otra "Ver cálculo". La acción principal depende del estado.
>
> Y la regla de abajo, que es de producto y no de diseño: **el sistema clasifica y
> evidencia; nunca dice "conciliado automáticamente"**. Dice "dentro de tolerancia,
> pendiente de aprobación". La diferencia es quién se hace responsable de afirmar que el
> Estado pagó mal — y eso lo firma una persona.»

---

# Parte V — Lo que se olvida

*Divider: 5 s.* «Dos cosas, y las dos se dejan siempre para el final.»

## F·01 — Estados de la interfaz — 1,5 min

**Idea única:** toda pantalla tiene cuatro estados, no uno.

> «Cargando, vacío, error, con datos. Toda pantalla, sin excepción.
>
> Y los errores tienen que ser **específicos**. Mirá el ejemplo: no dice "algo salió
> mal", dice **"certificado SIGE vencido"** con un botón para renovarlo. Un error
> genérico deja al usuario sin saber qué hacer.
>
> Tres reglas más, abajo:
>
> **Error de datos no es falla del sistema.** Si el archivo está mal, lo puede arreglar
> el usuario y hay que decírselo. Si fallamos nosotros, no tiene sentido pedirle que
> corrija nada.
>
> **Cero no es vacío.** Cero discrepancias es una buena noticia: se muestra el cero y se
> celebra, no se pone una tabla en blanco.
>
> **El dato rancio se avisa.** Si el KPI se está calculando sobre una sincronización de
> hace seis días, hay que decirlo. Un dashboard que miente sobre su frescura es peor que
> no tener dashboard.»

## F·02 — Accesibilidad mínima — 1,5 min

**Idea única:** cuatro reglas, y la primera es la que más importa acá.

> «Cuatro pares. A la izquierda mal, a la derecha bien.
>
> **Estado solo por color.** Este es el crítico en este producto. Arriba a la izquierda,
> "conciliado" y "discrepancia" se distinguen solo por el tono de un punto. Para una
> persona con daltonismo —cerca del 6 % de los hombres— **esas dos filas son la misma
> fila**. Y acá se está mirando plata. La solución es barata: ícono, texto y color. Los
> tres, siempre.
>
> **Contraste.** El mismo monto, ilegible y legible. Se mide, no se estima a ojo.
>
> **Touch target.** Mínimo 44 por 44. El director revisa desde un iPad en una reunión.
>
> **Foco visible.** Si no se ve dónde está el foco, la aplicación no se puede usar con
> teclado. Y si usamos componentes accesibles de base, esto viene resuelto solo.»

## F·03 — Checklist — 1 min

**Idea única:** así se sabe cuándo un componente está terminado.

> «Y esto es lo que llevo pegado al lado del monitor. Antes de dar un componente por
> terminado: escala de color en vez de un color suelto, token de rol en vez de token de
> pintura, semánticos constantes en los dos temas, los seis estados de interacción, los
> cuatro estados de pantalla, cifras tabulares en todo dato, contraste más touch target
> más foco, y no reimplementar algo que ya existe en el sistema.
>
> Ocho puntos. Si pasan los ocho, está listo.»

---

## Cierre — 30 s

> «Eso es el sistema. La idea de fondo es una sola: **que las decisiones se tomen una vez
> y queden escritas**, en vez de volver a discutirlas en cada pantalla.
>
> Todo esto está en el repositorio, en `docs/10-tokens-de-diseno.md`, y las convenciones
> de frontend en `CLAUDE.md`. ¿Qué les hace ruido?»

---

## Preguntas que te pueden hacer

**«¿No es mucho proceso para un dashboard?»**
> «Es una vez. Los tokens y los cuatro radios se definen una tarde y después cada
> pantalla nueva sale más rápido, porque ya no hay nada que decidir. Lo caro es lo
> contrario: cincuenta pantallas donde cada una eligió su propio gris.»

**«¿Por qué no usamos una librería de componentes y listo?»**
> «Es exactamente lo que hacemos: la base viene de una librería accesible. Lo que no
> viene en la caja es esto — qué azul es el nuestro, qué significa cada estado, cuántos
> estados tiene una tabla. Eso es el sistema, y va encima de la librería.»

**«El mockup ya está aprobado por el CEO, ¿por qué cambiarlo?»**
> «El look no cambia: la paleta es la del mockup y las pantallas se ven igual. Lo que
> cambia es cómo está construido por dentro, y lo que se agrega son los estados que el
> mockup no muestra porque solo dibuja el caso perfecto.»

**«¿Cuánto de esto es opcional?»**
> «Lo de la Parte V, ninguno. Un componente sin estado de error no está terminado, está
> a medias — y lo que falta aparece en producción, que es el peor momento.»

**«¿Y el modo claro? El mockup es todo oscuro.»**
> «Por eso los tokens se llaman por rol. Hoy solo existe el oscuro, pero el día que un
> director quiera imprimir un reporte, agregarlo es cambiar valores, no reescribir
> componentes. Si los tokens se llamaran `--blue-black`, sería un proyecto.»

---

## Notas de entrega

- **Es una guía, no una defensa.** No estás justificando decisiones: estás fijando reglas
  para que el equipo no tenga que decidirlas de nuevo.
- **Las láminas son demos.** Señalá la pantalla y hablá; no leas el contenido en voz alta.
- **Las tres que más rinden son V·01, V·03 y E·04.** Si el tiempo se acorta, sacrificá
  V·04 y C·02.
- **Ruta de 8 minutos:** portada → P·01 → V·01 → V·03 → C·01 → E·04 → F·01 → F·02 → F·03.
  Con `M` saltás directo.
- **Mostrá el cambio de tema en vivo** si podés: el deck está pintado con los tokens
  reales, así que cambiar el tema del sistema lo cambia entero. Es la demostración más
  corta de por qué los tokens se nombran por rol.
