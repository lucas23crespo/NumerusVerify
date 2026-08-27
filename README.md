# Numerus Verify

Plataforma multi-tenant de auditoría y conciliación de subvenciones escolares chilenas,
para Grupo Numerus.

> **Lee `CLAUDE.md` antes de escribir código.** Contiene las ocho reglas inviolables del
> producto, el glosario de dominio y las convenciones. No es documentación opcional: es
> el contrato del proyecto.

## Estado

**Sesión 1 — fundaciones.** Hay esqueleto, documentación y modelo de datos propuesto.
**No hay lógica de negocio, ni pantallas, ni migraciones.**

El bloqueante duro es el **catálogo oficial de fórmulas legales** (USE Art. 9 y Art. 7,
SEP por tramo, PIE, FICOM, subvención regular). Sin él no hay motor. Ver
`docs/30-decisiones-pendientes.md` D-05.

## Estructura

```
apps/
  web/        Next.js 16 (App Router) + Tailwind 4
  api/        NestJS 11 — GrantCoreService
  engine/     Python 3.12 + Polars — DatasetBuildingEngine + GrantEngine
packages/
  shared/     Tipos y schemas Zod compartidos web ↔ api
  contracts/  OpenAPI generado
infra/        Terraform (vacío)
docs/         Análisis, tokens, inventario funcional, modelo de datos, decisiones
```

## Empezar

```bash
pnpm install
pnpm build      # compila los 5 paquetes
pnpm typecheck  # TypeScript estricto
pnpm check      # Biome (lint + formato)
pnpm dev        # web en :3000, api en :3001
```

El motor Python va aparte:

```bash
make -C apps/engine venv
make -C apps/engine test
```

> `make venv` requiere **Python 3.12**, que hoy no está instalado en la máquina de
> desarrollo. Ver `apps/engine/README.md`.

## Documentación

| Archivo | Qué contiene |
|---|---|
| `CLAUDE.md` | **Contrato del proyecto**: reglas inviolables, glosario, convenciones |
| `docs/00-analisis-alcance.md` | Presupuesto vs. mockups, y la brecha entre ambos |
| `docs/01-stack-y-presupuesto.md` | Justificación de cada herramienta; estimación de esfuerzo |
| `docs/10-tokens-de-diseno.md` | Tokens de diseño extraídos de los mockups |
| `docs/11-inventario-funcional.md` | Qué hace cada pantalla y qué falta |
| `docs/20-modelo-de-datos.md` | Modelo entidad-relación (propuesta, con diagramas) |
| `docs/30-decisiones-pendientes.md` | **Consultar antes de asumir nada** |
| `docs/mockups/` | Los 9 HTML del CEO — referencia visual, no código a portar |
| `docs/PRESENTACION-ARQUITECTURA.html` | **Presentación navegable** de arquitectura y UI/UX — abrir en el navegador (← → · M) |
| `docs/SPEECH-PRESENTACION.md` | Guion para presentarla: idea por lámina, tiempos y preguntas previstas |
| `docs/PRESENTACION-UI-UX.html` | **Planos de UI/UX**: proceso, sistema visual, composición, componentes resueltos y estados |
| `docs/SPEECH-UI-UX.md` | Guion de esa presentación |
| `docs/PRESENTACION-CSS.html` | **CSS del dashboard**: BEM + SCSS + design tokens en Angular |
| `docs/SPEECH-CSS.md` | Guion de esa presentación |
