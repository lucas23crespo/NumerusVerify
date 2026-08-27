# NumerusNexos — Inventario de tokens de diseño

Extraído de los 9 mockups HTML del CEO (`docs/mockups/`).

> **Estos mockups son referencia visual, no código fuente.** El CSS no se porta: se
> reconstruye como sistema de diseño con tokens sobre Tailwind + shadcn/ui. Los SVG de
> gráficos son *placeholders estáticos* y se reemplazan por componentes Recharts con
> datos reales. Ver §8 para lo que el mockup no resuelve.

---

## 1. Paleta

Los mockups declaran 18 custom properties en `:root`. Idénticas en las 9 pantallas —
la paleta ya está congelada por el CEO.

### 1.1 Marca

| Token mockup | Hex | Uso observado |
|---|---|---|
| `--blue-primary` | `#1E3FD4` | Acción primaria, `nav-item.active`, toggle encendido, `btn-primary`. Siempre con `box-shadow` de glow |
| `--blue-dark` | `#0A1650` | Declarado, **sin uso** en ninguna pantalla |
| `--blue-mid` | `#3D5FE0` | Declarado, **sin uso** |
| `--blue-tint` | `#E7EBFB` | Declarado, **sin uso** |
| `--orange` | `#F5A623` | Declarado, **sin uso** (lo reemplaza `--amber`) |
| `--off-white` | `#F2F0EC` | Color de texto de `body` |
| `--white` | `#FFFFFF` | Títulos, valores KPI, knob del toggle |

> Cuatro tokens declarados y nunca usados. En el sistema de diseño real **no se portan**
> hasta que exista un uso. Un token sin uso es deuda.

### 1.2 Superficie y texto

| Token mockup | Hex | Uso |
|---|---|---|
| `--blue-black` | `#0A0F1F` | Fondo base de la app |
| `--blue-black-2` | `#10152B` | Declarado, sin uso directo (el fondo real es el gradiente) |
| `--blue-grey` | `#7A88B8` | Texto secundario, labels, ejes de gráficos, placeholders |

Escala de texto sobre fondo oscuro, expresada como alfa de blanco:

| Alfa | Rol |
|---|---|
| `#FFFFFF` | Título de página, valor KPI, nombre en negrita |
| `rgba(255,255,255,0.90)` | `field-label` |
| `rgba(255,255,255,0.85)` | Celda de tabla, cuerpo |
| `rgba(255,255,255,0.80)` | Texto de actividad |
| `rgba(255,255,255,0.55–0.60)` | Nav inactivo, pill inactivo |
| `rgba(255,255,255,0.28)` | `nav-label` (encabezado de grupo del sidebar) |

### 1.3 Semánticos de estado

Aquí está el corazón del sistema. El mockup **codifica el estado solo por color**
(punto + tono), lo que es un problema de accesibilidad — ver §8.

| Estado | Token | Hex texto | Fondo | Borde | Dónde |
|---|---|---|---|---|---|
| OK / Conciliado / Validado / Calculado | `--celeste` `#7FA3E8`, `--celeste-deep` `#9DBBF5` | `--celeste-deep` | `rgba(127,163,232,0.14)` | `rgba(127,163,232,0.25)` | `badge-ok`, `panel-tag`, estado "Conectado" |
| Advertencia / Revisión / Días faltantes | `--amber` `#E8A63D` | `--amber` | `rgba(232,166,61,0.16)` | — | `badge-warn` |
| Error / Discrepancia / Crítico | `--ember-red` `#C94E2E`, texto `#E88168` | `#E88168` | `rgba(201,78,46,0.18)` | `rgba(201,78,46,0.4)` | `badge-error`, `btn-danger`, `panel.danger` |
| Acento cálido / pendiente / "en curso" | `--durazno` `#E8935C` | `--durazno` | `rgba(232,147,92,0.15)` | `rgba(232,147,92,0.4)` | `live-dot`, `pill.active`, paso actual del stepper, escenario −5% |
| Categórico / secundario | `--plum` `#6B4E9E`, `--plum-light` `#9678C9` | `--plum-light` | `rgba(107,78,158,0.20)` | — | Serie FICOM, KPI tasa de conciliación, reporte "Auditoría completa" |
| Neutro / sin dato | `--blue-grey` `#7A88B8` | | `rgba(255,255,255,0.06)` | | Guion `—`, evento sin severidad |

`--wicker-beige` `#D9B896` está declarado y sin uso.

**Regla de composición observada:** todo estado se pinta como
`color = token`, `background = rgba(token, 0.14–0.18)`, `border = rgba(token, 0.25–0.4)`.
Eso se modela como una sola receta con tres alfas, no como 18 colores sueltos.

### 1.4 Series de gráficos

| Serie | Hex |
|---|---|
| SEP / histórico real | `#5B7CE8` |
| PIE / proyección base | `#7FA3E8` |
| FICOM | `#9678C9` |
| Escenario asistencia −5% | `#E8935C` |
| Escenario asistencia −10% | `#E88168` |
| XLSX / CSV (badge de archivo) | `#8FA6F0` |

`#5B7CE8` y `#8FA6F0` aparecen **hardcodeados en los SVG** y no existen como custom
property. Al portar hay que promoverlos a tokens de la escala categórica.

---

## 2. Tipografía

La familia principal es **San Francisco**, de Apple, tomada del *system stack* — no se
descarga. Inter queda como respaldo para todo lo que no sea un dispositivo Apple, y
es **la única webfont del producto**: no hay una segunda familia.

| Familia | Token | Rol | Pesos usados |
|---|---|---|---|
| **SF Pro** → Inter | `--font-display` | Display: marca, título de página, título de panel, valor KPI, avatar | 600, 700 |
| **SF Pro** → Inter | `--font-ui` | UI: cuerpo y celdas de tabla (400), botones y labels (500), énfasis (600) | 400, 500, 600 |
| **SF Pro** → Inter | `--font-data` | Datos: cifras, RBD, montos, timestamps, labels en versalita, badges, tags. **Utility, no solo familia** — arrastra `tabular-nums` | 400, 600 |
| *(sistema)* | `--font-code` | Código real: `code`, `kbd`, `samp`, `pre`. Mono del sistema, cero descarga | — |

### Por qué SF no se auto-hospeda

> **La licencia de Apple no permite servir SF como webfont ni redistribuir los
> archivos.** Permite usarla para diseñar y desarrollar software para plataformas
> Apple, nada más. Copiar los `.otf` a este repositorio — por ejemplo desde uno de los
> mirrors de GitHub que circulan — sería una infracción de licencia en un producto
> comercial. **No se hace.**

El *system stack* resuelve el problema completo: en macOS e iOS el sistema entrega la
SF Pro real, sin descargar un solo byte y sin redistribuir nada. Además `-apple-system`
elige **solo** el tamaño óptico correcto — SF Pro Display para texto grande, SF Pro Text
para cuerpo — algo que una copia auto-hospedada solo podría imitar cargando dos familias
y conmutando por breakpoint.

Fuera de Apple la cadena cae en Inter (variable, un archivo cubre 400–600), que es lo
más cercano a SF disponible con licencia abierta. El navegador solo descarga una
webfont que efectivamente usa para pintar, así que un Mac o un iPhone resuelven SF
primero y no pagan por ella.

**La regla implícita más importante del sistema:** *todo dato se distingue del texto*.
RBD, montos UF, fechas, porcentajes, nombres de archivo, números de voucher. Esto no
está escrito en ningún lado del mockup pero se cumple en las 9 pantallas.

Lo que **cambió** es cómo se distingue. Antes por familia — una monoespaciada. Ahora
por **cifras tabulares**, peso y tracking, dentro de la misma familia. El motivo es que
de una mono este producto solo usaba una cosa: que la columna de montos cuadre. Medido
sobre la fuente servida, Inter proporcional pinta `111111` en 97,62px y `000000` en
151,41px — una columna de dinero **no** alinea. Con `tabular-nums` ambas miden 155,63px.

> Por eso `font-data` está declarado con `@utility` y no como un token de familia
> suelto: la feature viaja **con** la familia. Un `--font-data` que solo fijara
> `font-family` perdería en silencio la alineación, que era justamente lo que la mono
> estaba aportando.

> **Cero rasgado: no disponible.** Google Fonts sirve Inter con `zero`, `cv01` y `ss02`
> **removidos** — verificado renderizando las tres variantes, salen idénticas. No sirve
> agregar `font-feature-settings: "zero"`; se ignora. Conseguir un `0` rasgado exigiría
> auto-hospedar Inter desde rsms.me. Queda como decisión abierta si la ambigüedad
> `0`/`O` en un RBD llega a doler.

Display y UI comparten familia: la jerarquía la dan **el peso y el tamaño**, no el
contraste entre dos tipografías. Aun así los tokens siguen separados — `--font-display`
y `--font-ui` marcan intención distinta, y mantenerlos permite volver a divergir sin
tocar cada componente.

> **Nota histórica:** los mockups de `docs/mockups/` usan **Bricolage Grotesque** para
> display y **Sora** para UI, y cargan IBM Plex Mono como fuente de datos. Ninguna de
> las tres se usa. Tampoco hay ya ninguna mono descargada: se probó JetBrains Mono y
> después Geist Mono, y ambas se revirtieron a favor de una sola familia. Los mockups no se regeneraron: **para tipografía
> manda este documento**.

### Escala tipográfica observada

| px | Familia | Uso |
|---|---|---|
| 34 | SF Pro 600 | Valor KPI |
| 32 | SF Pro 600 | Título de página (`letter-spacing: -0.01em`) |
| 24 | SF Pro 600 | Total dentro del donut |
| 20 | SF Pro 600 | Marca del sidebar |
| 18–19 | SF Pro 600 | Título de panel |
| 15 | SF Pro 600 | Título de panel compacto (sidebar derecho) |
| 13.5 | SF Pro 600 | Nav item, `field-label`, input |
| 13 | SF Pro 500 | Botón |
| 13 | SF Pro 400 | Celda de tabla, texto de actividad |
| 12.5 | SF Pro 400 | `panel-sub` |
| 12 | SF Mono 600 | Botón de segmented / period / pill |
| 11.5 | SF Pro 400 | `field-hint`, `kpi-foot` |
| 11 | SF Mono 400 | `sidebar-foot`, `toggle-status`, meta |
| 10.5 | SF Mono 600 | `kpi-label` (`0.09em`), `badge`, `panel-tag` |
| 10 | SF Mono 500 | `th` de tabla (`0.06–0.07em`), `nav-label` (`0.16em`) |

Los valores fraccionarios (13.5, 12.5, 11.5, 10.5) son ruido de maqueta a mano.
**Al portar se normalizan a una escala de 8 pasos**; nadie distingue 13.5 de 13.

---

## 3. Espaciado, radios y sombras

### Radios

| px | Uso |
|---|---|
| 20 | Badge y pill (cápsula) |
| 18 | `.glass` — el radio canónico de tarjeta/panel |
| 14 | Avatar, ícono de integración 52px |
| 11–12 | `nav-item`, `subnav-item`, `period-toggle`, `sidebar-foot` |
| 9–10 | Botón, `field-input`, `segmented`, `brand-mark`, ícono de actividad 34px |
| 7–8 | `panel-tag`, botón interno del segmented |
| 50% | Puntos de estado, knob del toggle |

Cuatro escalones reales: **cápsula (20) · tarjeta (18) · control (10) · micro (7)**.

### Espaciado

Base de 4/8 px con desviaciones a mano (11, 13, 22, 26, 30). Se normaliza a la escala
de Tailwind. Constantes estructurales:

- Sidebar: `252px` fijo, padding `30px 22px`
- Sub-nav de configuración: `240px`, gap `24px` con el contenido
- Main: padding `40px 48px 70px`
- Gap de grilla: `16px` (KPI/paneles), `18px` (paneles de configuración)
- `field-row`: grilla `260px 1fr`, gap `24px`, padding vertical `18px`

### Bordes y separadores

| Alfa de blanco | Uso |
|---|---|
| `0.10` | Borde de input, línea bajo `th` |
| `0.08` | Borde de `.glass` |
| `0.07` | Separador bajo `panel-head` |
| `0.06` | Borde del sidebar, línea de grilla de gráfico |
| `0.05` | Separador entre filas de tabla y `field-row` |

### Sombras

No hay elevación en el sentido clásico. Solo **glow de color**:
`0 0 Npx rgba(<token>, 0.35–0.55)`, con N ∈ {6, 8, 12, 16, 18, 20}.
6–8px para puntos de estado, 12–20px para superficies y botones.

---

## 4. Fondo y superficie

### Fondo de la app

```css
radial-gradient(ellipse 900px 500px at 85% -5%, rgba(30,63,212,0.35), transparent 60%),
radial-gradient(ellipse 700px 500px at  5% 100%, rgba(232,147,92,0.10), transparent 55%),
#0A0F1F
```

Azul arriba a la derecha, durazno abajo a la izquierda. Idéntico en las 9 pantallas.

### Overlay de grilla

Grilla de 48px de `rgba(255,255,255,0.025)`, `position: fixed`, con
`mask-image: radial-gradient(ellipse 100% 60% at 50% 0%, black, transparent 70%)` —
solo visible en el tercio superior. `pointer-events: none`, `z-index: 0`.

### `.glass` — la superficie canónica

```css
background: linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.015));
border: 1px solid rgba(255,255,255,0.08);
border-radius: 18px;
backdrop-filter: blur(6px);
```

Una sola definición para KPI cards, paneles, sub-nav y dropzone. **Es el token de
superficie del sistema.**

**Variante de acento:** un panel puede llevar `border-top: 2px solid rgba(<token>, 0.4–0.55)`
para categorizarse por color. Se usa sistemáticamente en las pantallas de configuración
e integraciones. Es un token propio: `panel-accent-{celeste|amber|durazno|plum|ember}`.

Los KPI del Home usan además `::before` con
`linear-gradient(90deg, var(--celeste), transparent)` de 2px — misma idea, otra técnica.
Se unifica en una sola.

---

## 5. Movimiento

| Keyframe | Definición | Uso |
|---|---|---|
| `fadeUp` | `opacity 0→1`, `translateY(10px)→0`, `0.5–0.6s ease` | Entrada de topbar, KPIs, paneles |
| `pulse` | `opacity 1→0.4→1`, `2s infinite` | `live-dot` "SYNC EN VIVO" |
| `drawLine` | `stroke-dashoffset 1000→0`, `1.6–1.8s ease` | Trazado de líneas de gráfico al montar |

Cascada de entrada por `animation-delay`: KPIs a 0.02 / 0.08 / 0.14 / 0.20s; paneles a
0.15s; fila inferior a 0.25s.

Transiciones de interacción: `all 0.15s ease` (nav, pill), `0.2s ease` (toggle).

Además hay dos animaciones SVG `<animate>` que hacen latir el punto final de la serie
principal (`r: 4.5→6.5→4.5`, 2s).

> **Al portar:** respetar `prefers-reduced-motion`. `pulse` infinito y `drawLine` deben
> apagarse. El mockup no lo contempla.

---

## 6. Inventario de componentes

Derivado de las clases CSS de las 9 pantallas. Marcado según de dónde sale en el port.

### Layout

| Componente | Origen | Nota |
|---|---|---|
| `AppShell` | a medida | Grilla `252px 1fr` + overlay de grilla + fondo |
| `Sidebar` / `NavGroup` / `NavItem` | a medida | Nav activo con borde interno izquierdo celeste |
| `SettingsLayout` + `SubNav` | a medida | Grilla `240px 1fr`, solo en Configuración |
| `Topbar` + `Breadcrumb` + `PageTitle` | a medida | |
| `SaveBar` | a medida | Cancelar + Guardar, al pie del contenido de configuración |

### Superficie y datos

| Componente | Origen | Nota |
|---|---|---|
| `GlassPanel` (+ variante `accent`, `danger`) | shadcn `Card` retematizado | |
| `KpiCard` | a medida sobre `GlassPanel` | Label, valor, delta, foot, sparkline |
| `StatusBadge` | shadcn `Badge` | 4 variantes + **texto/ícono, no solo color** |
| `DataTable` | **TanStack Table** | 850–1.200 filas: orden, filtro, selección, virtualización |
| `ActivityFeed` / `ActivityItem` | a medida | Ícono con fondo tintado + texto + timestamp mono |
| `Stepper` (vertical) | a medida | Estados `done` / `current` / `pending` |
| `SummaryList` | a medida | Fila label/valor con variante `warn` / `error` |
| `AssumptionList` | a medida | Igual patrón que `SummaryList`; **se unifican** |

### Controles

| Componente | Origen |
|---|---|
| `Button` (`primary`, `ghost`, `danger`, `icon`) | shadcn `Button` |
| `Toggle` | shadcn `Switch` |
| `Segmented` | shadcn `ToggleGroup` |
| `PeriodToggle` | Es un `Segmented`. **Se unifican** |
| `ScenarioPill` / `Pill` / `FormatButton` / `ReportTypeCard` | shadcn `ToggleGroup` con 4 presentaciones. **Se unifican en un `SelectableGroup`** |
| `Input` / `Select` / `DateRange` | shadcn + react-hook-form + Zod |
| `FieldRow` | a medida — label + hint a la izquierda, control a la derecha |
| `Dropzone` + `FileRow` + `ProgressBar` | **Uppy + tus** (reanudable, 50 MB) |

### Visualización

| Componente | Origen | Nota |
|---|---|---|
| `Sparkline` | Recharts `AreaChart` | Hoy es un `<path>` fijo |
| `MultiSeriesArea` | Recharts | Hoy `<path>` fijo con `drawLine` |
| `DonutChart` | Recharts `PieChart` | Hoy `stroke-dasharray` calculado a mano |
| `ProjectionChart` | **SVG a medida** | Banda de confianza + línea sólida histórica + punteada proyectada + divisor vertical. Recharts no lo hace cómodo |
| `Legend` (punto y guion) | a medida | |

**El mockup tiene ~9 presentaciones distintas para 3 primitivas reales**
(seleccionable, superficie, fila label/valor). El sistema de diseño debe colapsarlas.

---

## 7. Iconografía

Todos los íconos son SVG inline, `viewBox="0 0 24 24"`, `fill="none"`,
`stroke-width` 1.4–2.5, `stroke-linecap="round"`. Tamaños: 12 (stepper), 14–15
(actividad, sub-nav), 16–18 (archivo, schedule), 24 (dropzone, integración).

Estilo lineal redondeado consistente con **Lucide**, que ya viene con shadcn/ui.
No hay que dibujar íconos: hay que mapearlos.

---

## 8. Lo que el mockup no resuelve

Esto no es crítica al mockup — es el trabajo que falta. Ninguna de estas cosas es
opcional en el producto real.

1. **Estado codificado solo por color.** `badge-ok`/`warn`/`error` se distinguen por
   tono y por un punto de 6px. Un usuario con deuteranopía no distingue
   "Conciliado" de "Discrepancia". **Cada estado necesita ícono propio además del
   color.** El texto ya está; el ícono falta.
2. **Contraste sin verificar.** `--blue-grey #7A88B8` sobre `#0A0F1F` da ~5.6:1 — pasa
   AA en texto normal. Pero se usa a 10px y a 10.5px, y `rgba(255,255,255,0.28)` del
   `nav-label` está muy por debajo de AA. Hay que auditar el conjunto contra
   WCAG 2.2 AA antes de congelar los tokens.
3. **Sin modo claro.** Todo asume fondo oscuro. Un director que imprime un reporte o
   revisa con sol de frente lo va a pedir. Los tokens deben nacer semánticos
   (`surface`, `text-muted`, `state-error`) y no literales (`blue-black`, `celeste`),
   para que un tema claro sea posible sin reescribir componentes.
4. **Sin responsive.** Grillas fijas de escritorio: `252px 1fr`, `repeat(4, 1fr)`,
   `1.5fr 1fr`, `260px 1fr`. No hay un solo `@media`. Mínimo: tablet.
5. **Solo el camino feliz.** No hay vacío, carga ni error en ninguna pantalla. Ver
   `11-inventario-funcional.md` §11.
6. **Sin foco visible.** Solo `field-input:focus` está definido. Nav, botones, toggles,
   pills y filas de tabla no tienen estado de foco de teclado.
7. **Sin semántica.** `div` con `cursor: pointer` para nav, toggles y pills. Nada de
   `role`, `aria-checked`, `aria-current`, ni orden de tabulación. Al portar sobre
   shadcn/Radix esto se resuelve solo, siempre que no se copie el markup.
8. **Datos hardcodeados en el trazado.** Las coordenadas de los `<path>` son literales.
   Los gráficos no existen todavía; hay que construirlos.
9. **`prefers-reduced-motion` sin contemplar.** Ver §5.

---

## 9. Cómo se porta esto

1. Tokens semánticos en CSS custom properties bajo `@theme` de Tailwind v4, con
   nombres de rol (`--color-surface`, `--color-state-error`), no de pintura.
2. shadcn/ui inicializado con esos tokens. La receta `.glass` vive en la variante base
   de `Card`; ningún componente la reimplementa.
3. Los cuatro tokens sin uso (§1.1) y `--wicker-beige` **no se portan**.
4. Los hex hardcodeados en SVG (§1.4) se promueven a la escala categórica de gráficos.
5. La escala tipográfica se normaliza a 8 pasos; se descartan los fraccionarios.
6. Cada estado semántico se define como `{ icono, etiqueta, color }` — nunca solo color.
7. Se audita contraste antes de congelar. Ver §8.2.
