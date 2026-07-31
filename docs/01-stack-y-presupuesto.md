# NumerusNexos — Stack técnico y propuesta económica

Complemento de `00-analisis-alcance.md`. Todos los montos en CLP, julio 2026.

---

## Parte 1 — Herramientas

### 1.1 Monorepo

```
numerusnexos/
├── apps/
│   ├── web/        Next.js 16 (App Router) — las 8+ pantallas
│   ├── api/        NestJS — GrantCoreService
│   └── engine/     Python 3.12 + Polars — DatasetBuildingEngine + GrantEngine
├── packages/
│   ├── shared/     Tipos + schemas Zod compartidos web ↔ api
│   └── contracts/  OpenAPI generado (el "Contrato de API" de la Etapa 2)
└── infra/          Terraform
```

Gestión: **pnpm + Turborepo**. Formato/lint: **Biome**.

### 1.2 Backend core (`apps/api`)

| Herramienta | Para qué | Nota |
|---|---|---|
| **NestJS + TypeScript** | GrantCoreService | Modular por diseño, encaja con el "monolito modular" del Excel. Comparte tipos con el frontend — ahorro real de horas |
| **Drizzle ORM** | Acceso a Postgres | Prefiero Drizzle sobre Prisma acá: el Excel exige **particionado por `tenant_id`** y yo recomiendo **Row-Level Security**; Drizzle deja escribir SQL crudo donde importa. Prisma pelea con ambas cosas |
| **Zod** | Validación de entrada | Mismos schemas en `web` y `api` |
| **`@nestjs/bull` + Cloud Tasks** | Orquestación de ejecuciones | El Excel especifica disparo asíncrono del Job |
| **otplib** | 2FA / TOTP | Requisito del mockup de Seguridad |
| **ExcelJS** | Export XLSX | Reportes |
| **Playwright (modo PDF)** | Reportes PDF con membrete | Más control tipográfico que react-pdf para documentos contables |

> **Decisión pendiente:** si Numerus es una casa Java, el core debería ser **Spring Boot** para que su equipo pueda mantenerlo. El Excel no lo fija. Pregunta esto antes de escribir una línea — es la decisión más cara de revertir.

### 1.3 Motores (`apps/engine`)

| Herramienta | Para qué |
|---|---|
| **Python 3.12 + Polars** | Especificado en el Excel. Es la elección correcta: Polars sobre Pandas para los volúmenes del pico trimestral |
| **PyArrow / Parquet** | Snapshots inmutables con hash |
| **Pydantic** | Definición tipada de las reglas de cálculo y sus vigencias |
| **pytest + Hypothesis** | Testing de fórmulas. **Hypothesis (property-based testing) es clave**: en vez de 10 casos de ejemplo, generas miles de combinaciones de asistencia/tramo/factor y verificas invariantes legales. Para fórmulas con consecuencia legal, esto vale su peso en oro |
| **`ruff`** | Lint |

### 1.4 Frontend (`apps/web`)

| Herramienta | Para qué | Nota |
|---|---|---|
| **Next.js 16 + TypeScript** | Las pantallas | |
| **Tailwind + shadcn/ui** | Sistema de diseño | Los mockups son CSS a mano; shadcn da la base accesible y el look se conserva con tokens |
| **TanStack Table** | Tablas | **No opcional.** 850–1.200 colegios con filtros, orden, selección y virtualización. Una `<table>` a mano no aguanta |
| **TanStack Query** | Estado servidor, polling/refetch | |
| **Recharts** (+ SVG a medida) | Gráficos | Recharts para KPIs y series; SVG propio para las bandas de escenario de Proyecciones |
| **Uppy + protocolo tus** | Carga de archivos | Los mockups permiten 50 MB. Subida **reanudable** — un colegio con internet malo no puede perder 18 MB al 64% |
| **react-hook-form + Zod** | Formularios de configuración | Son muchos |
| **`nuqs`** | Filtros en la URL | Para que un auditor pueda compartir una vista filtrada por link |

### 1.5 Infraestructura (GCP, según el Excel)

Cloud Run (service + job) · Cloud SQL PostgreSQL 16 (particionado, HA) · Cloud Storage (`raw/` + `datasets/` con lifecycle) · Cloud Tasks · **Cloud Scheduler** (los reportes programados del mockup) · Secret Manager · VPC + Serverless VPC Access · Artifact Registry · Cloud Logging + Monitoring.

**Terraform** para todo. **GitHub Actions** para CI/CD.

### 1.6 Servicios externos (con costo o contrato)

| Servicio | Para qué | Costo aprox. |
|---|---|---|
| **Certificado digital institucional** | Acceso al web service SIGE | Renovación anual — vence dic 2026 según el mockup |
| **Firma electrónica avanzada** (Acepta / eCertChile / E-Sign) | "Firma digital opcional" en los PDF | 300k–1M CLP/año, a cotizar |
| **Resend** o **AWS SES** | Correo (alertas + resumen diario + reportes programados) | 20–90 USD/mes |
| **Twilio** | SMS de alertas críticas | Por mensaje, volumen bajo |
| **Sentry** | Errores en producción | 26–80 USD/mes |
| **API Banco Central / mindicador.cl** | Serie de UF | Gratis |
| **Padrón MINEDUC de RBD** | Validación de RBD | Gratis (datos.gob.cl) |
| **API Elev Educación** | Asistencia diaria | Interno Grupo Numerus |
| **API Numerus Finanzas** | Liquidaciones y asientos | Interno Grupo Numerus |

### 1.7 Costo operacional mensual (lo paga Numerus, no tú)

Estimación gruesa a régimen, 850–1.200 colegios:

| Componente | USD/mes aprox. |
|---|---|
| Cloud SQL (4 vCPU / 16 GB, HA, ~500 GB) | 500–700 |
| Cloud Run service | 50–100 |
| Cloud Run Jobs (picos trimestrales) | 100–200 |
| Cloud Storage + egress | 80–130 |
| Tasks / Secrets / Logging | ~50 |
| **Total GCP** | **~800–1.200 USD/mes ≈ 760k–1,15M CLP/mes** |

**Déjalo por escrito en la propuesta.** Si no lo adviertes ahora, la primera factura de GCP va a aparecer como un problema tuyo.

---

## Parte 2 — Cuánto cobrar

### 2.1 El tamaño real del proyecto

| Bloque | Horas |
|---|---:|
| Etapa 0 — Diseño global (del Excel) | 125 |
| Etapa 1 — Infraestructura GCP (del Excel, hoy delegada) | 115 |
| Etapa 2 — Servicios (del Excel) | 468 |
| Etapa 3 — Motores (del Excel) | 168 |
| Frontend MVP (shell, home, carga, validación, resultados, auth) | 230 |
| **Subtotal Fase 1 (MVP funcional)** | **1.106** |
| Frontend restante (auditorías, discrepancias, proyecciones, reportes, config completa, responsive, a11y, E2E) | 290 |
| PIE + FICOM + subvención regular | 80 |
| Módulo Auditoría + flujo de discrepancias | 90 |
| Proyecciones / simulador | 70 |
| Voucher contable + plan de cuentas NIIF | 60 |
| Integración Elev + motor de promedios | 60 |
| Integración Numerus Finanzas (Prod/QA) | 50 |
| Notificaciones (3 canales + matriz + digest) | 45 |
| Seguridad avanzada (2FA, sesiones, IP, log inmutable) | 50 |
| Reportería avanzada (PDF firmado, programados, retención) | 55 |
| Trazabilidad del cálculo ("¿por qué este monto?") | 40 |
| **Subtotal Fase 2** | **890** |
| **TOTAL** | **1.996 h** |

A 35 h/semana: **57 semanas ≈ 13 meses** para una persona. El Excel decía 5 meses porque cotizaba el 38% del producto que muestran los mockups.

### 2.2 Escenarios de precio

| Tarifa | Fase 1 (1.106 h) neto → bruto | Fase 2 (890 h) neto → bruto | Total neto → bruto |
|---|---|---|---|
| 20.000 (actual) | 22.120.000 → **26.100.295** | 17.800.000 → **21.002.950** | 39.920.000 → **47.103.245** |
| 25.000 | 27.650.000 → **32.625.369** | 22.250.000 → **26.253.687** | 49.900.000 → **58.879.056** |
| **30.000 (recomendado)** | 33.180.000 → **39.150.442** | 26.700.000 → **31.504.425** | 59.880.000 → **70.654.867** |
| 35.000 | 38.710.000 → **45.675.516** | 31.150.000 → **36.755.162** | 69.860.000 → **82.430.678** |

*Bruto = neto ÷ (1 − 15,25%), la retención de boleta de honorarios que ya usa tu planilla. El bruto es lo que facturas; el neto es lo que te llega.*

### 2.3 Sobre la tarifa de 20.000 CLP/h

Son **≈ 21 USD/hora**. Para un full-stack senior que además diseña la arquitectura, levanta la infraestructura, escribe el motor de cálculo y responde solo por un sistema multi-tenant que mueve plata pública de 850 colegios, está por debajo del mercado chileno. El rango de referencia para ese perfil como freelance es **30.000–45.000 CLP/h**; una agencia cobra 60.000–100.000+.

Hay además un factor que no está en la tarifa: **el riesgo**. Si el motor calcula mal, el daño es financiero y legal, y recae sobre ti como persona natural. Eso se cobra.

### 2.4 Cómo lo plantearía

**No subas la tarifa de lo ya cotizado.** El Excel salió a 20.000 CLP/h por 761 h y honrarlo te da autoridad para el resto. La conversación correcta es de **alcance**, no de precio:

> "El presupuesto v2.0 cubre el motor de cálculo: 761 horas. Los mockups que me enviaste incluyen el frontend completo — que en la planilla está en 0 horas, delegado a Numerus — más seis módulos que no están cotizados: PIE y FICOM, auditoría y discrepancias, proyecciones, voucher contable, dos integraciones y notificaciones. El producto de los mockups son ~2.000 horas. Necesito que definamos qué construimos."

Después de eso, tres movidas concretas:

1. **Precio fijo por fase con alcance congelado**, no bolsa de horas abierta. Un anexo por fase que liste entregables, y cualquier cosa fuera de esa lista es una orden de cambio nueva. Es la única protección real contra el crecimiento silencioso del alcance — que en este proyecto ya ocurrió una vez.

2. **Tarifa diferenciada por fase.** Mantén 20.000 para la Fase 1 si necesitas cerrar rápido, y cotiza la Fase 2 a 30.000. Es defendible: la Fase 2 es alcance nuevo, negociado desde cero, y para entonces ya habrás demostrado el motor funcionando.

3. **Retainer de mantención** una vez en producción: **15–18% anual del costo de construcción**. Sobre una Fase 1 de ~26M bruto son ~4M/año ≈ **330.000 CLP/mes**. Cubre correcciones, actualización de factores legales cuando cambia la normativa (que cambia), renovación de certificados y soporte. Sin esto, el mantenimiento te lo van a pedir gratis.

### 2.5 La conversación que vale más que la tarifa

Numerus **le va a vender esto a colegios**. Los mockups hablan de 850 hoy y la arquitectura se dimensionó para 1.200. Eso es un SaaS con ingreso recurrente, y tú estás cotizando como si fuera un encargo que se paga una vez y se acaba.

Orden de magnitud: si Numerus cobra 15.000 CLP por colegio al mes, 850 colegios son **12,7 M CLP mensuales** — más que todo tu presupuesto original cada dos meses.

Vale la pena poner sobre la mesa una de estas dos, aunque digan que no:

- **Fee por colegio activo**: 1.000 CLP/colegio/mes → 850.000 CLP/mes ≈ 10,2 M/año recurrente.
- **Royalty**: 3–5% de los ingresos del producto durante 3–5 años.

A cambio puedes bajar el precio de construcción, lo que además le resuelve a ellos el problema de caja. Si prefieren no compartir ingresos, entonces cobras el precio completo de construcción — pero que sea una decisión de ellos, no un supuesto tuyo.

**Y define la propiedad intelectual por escrito.** Si Numerus se queda con todo el código y todos los derechos comerciales, eso es parte del precio.

### 2.6 Mi recomendación en una línea

Cotiza **Fase 1 (MVP, 1.106 h) a 20.000 CLP/h = 26.100.295 CLP bruto**, con alcance congelado por anexo y entregas quincenales. Cotiza **Fase 2 (890 h) aparte a 30.000 CLP/h = 31.504.425 CLP bruto**, sin comprometerte todavía. Agrega **retainer de 330.000 CLP/mes** desde el día que entra a producción. Y pon el fee por colegio sobre la mesa antes de firmar — después de firmar ya no hay conversación.
