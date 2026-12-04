# infra — Terraform

Aprovisionamiento de la infraestructura GCP de NumerusNexos. **Vacío por ahora.**

## Topología destino

| Recurso | Nombre | Para qué |
|---|---|---|
| Cloud Run (service) | `numerusnexos-core` | La API NestJS |
| Cloud Run (job) | `numerusnexos-calc-engine` | Los motores Python |
| Cloud SQL | PostgreSQL 16, HA | Particionado por `tenant_id`, con Row-Level Security |
| Cloud Storage | `raw/` · `datasets/` | Archivos originales inmutables y snapshots Parquet, con lifecycle rules |
| Cloud Tasks | | Disparo asíncrono del job. Paralelismo acotado a 30–50 |
| Cloud Scheduler | | Reportes programados |
| Secret Manager | | Credenciales, certificado digital SIGE |
| VPC + Serverless VPC Access | | Cloud SQL nunca expuesto públicamente |
| Artifact Registry | | Imágenes de contenedor |
| Cloud Logging + Monitoring | | Observabilidad del motor |

## Antes de escribir el primer `.tf`

En la planilla, la Etapa 1 (Infraestructura) está **delegada a Numerus con 0 horas**, y
deja constancia de que "Numerus debe proponer y diseñar la topología arquitectónica de
acuerdo a sus requerimientos y lineamientos". Hay que confirmar quién levanta esto antes
de invertir tiempo acá.

Además, hay decisiones abiertas que condicionan el Terraform — proyecto y organización
GCP, estrategia de entornos (prod/QA/staging), backend del state. Ver
`docs/30-decisiones-pendientes.md`.
