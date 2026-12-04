# Numerus Verify — prototipo de interfaz

Diseño navegable de Numerus Verify. **Es solo frontend**: no tiene backend, base de datos,
autenticación ni variables de entorno. Todos los datos son de demostración.

**Ver en línea:** https://numerus-verify-web7.vercel.app

> Lo que vale aquí es el diseño. Las cifras son ficticias y **no hay fórmulas legales
> implementadas** (ver `docs/30-decisiones-pendientes.md`).

## Empezar

Requiere Node 20.9 o superior.

```bash
corepack enable      # activa la versión de pnpm del proyecto
pnpm install
pnpm dev             # http://localhost:3000
```

| Comando | Qué hace |
|---|---|
| `pnpm build` | Compila para producción |
| `pnpm start` | Sirve lo compilado |
| `pnpm typecheck` | Revisa los tipos |
| `pnpm test` | Pruebas de coherencia de los datos de demostración |
| `pnpm check` | Lint y formato (Biome) |

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4.
Los gráficos y componentes son propios, sin librería de UI.

## Estructura

```
apps/web/src/
  app/
    page.tsx          Inicio de sesión (solo visual, no valida nada)
    globals.css       Tokens de diseño: colores, tipografía, temas claro y oscuro
    (dashboard)/      Portal Cliente — lo usa el sostenedor
    consola/          Consola — la usa el equipo Numerus
  components/
    ui/               Piezas base: botón, tarjeta, tabla, badge, formularios, íconos
    shell/            Marco: menú lateral, barra superior, buscador, selector de colegio
    charts/           Gráfico de proyección
    home/             Inicio de ambas áreas y Verify vs MINEDUC
    asistencia/       Asistencia, promedios y proyección
    subvencion/       Financiamiento y cada subvención
    consola/          Clientes y gobierno normativo
  lib/                Navegación, formato y datos de demostración
docs/                 Alcance, modelo de datos, decisiones pendientes y mockups
```

## Pantallas

| Área | Entrada | Menú |
|---|---|---|
| Portal Cliente | `/resumen` | `lib/navigation.ts` |
| Consola | `/consola` | `lib/consola-navigation.ts` |

Las dos áreas están separadas a propósito y no comparten menú. Las entradas con
`hasMockup: false` aún no tienen mockup; varias muestran "Pantalla sin diseñar".

## Al conectar el backend

Los datos salen de módulos en `lib/`. Se reemplazan por llamadas a la API:

| Archivo | Contenido |
|---|---|
| `cartera.ts` | Sostenedores, colegios, cursos y montos: la fuente principal |
| `subvencion-builder.ts`, `subvenciones.ts` | Pantallas de cada subvención |
| `carrera-docente.ts`, `proyeccion.ts` | Carrera docente y proyección |
| `home-fixtures.ts`, `demo-data.ts` | Inicio, reportes, configuración e integraciones |
| `consola-*.ts` (menos `consola-navigation.ts`) | Pantallas de la Consola |
| `session.ts` | Usuario de ejemplo |
| `tenant.ts` | Ámbito: sostenedor y colegio seleccionado |

Los cálculos de esos archivos son **de demostración**. No copiarlos al motor real.
Las reglas del producto y el glosario están en `CLAUDE.md`.

## Deploy en Vercel

Directorio raíz: `apps/web`. Framework: Next.js. Sin variables de entorno.

## Documentación

| Archivo | Contenido |
|---|---|
| `docs/00-analisis-alcance.md` | Alcance y brecha con los mockups |
| `docs/01-stack-y-presupuesto.md` | Stack propuesto para el producto completo |
| `docs/10-tokens-de-diseno.md` | Tokens de diseño |
| `docs/11-inventario-funcional.md` | Qué hace cada pantalla y qué falta |
| `docs/20-modelo-de-datos.md` | Modelo de datos propuesto |
| `docs/30-decisiones-pendientes.md` | Decisiones abiertas |
| `docs/40-infraestructura-gcp.md` | Infraestructura propuesta |
| `docs/mockups/` | HTML originales de referencia |
| `docs/presentaciones/` | Presentaciones y guiones |
