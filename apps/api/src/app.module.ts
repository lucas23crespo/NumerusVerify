import { Module } from '@nestjs/common';
import { HealthController } from './health/health.controller';

/**
 * Root module. The Excel calls the target shape a "modular monolith": each
 * budgeted service (Identidad, Ingesta, Validación, Mantenedor de Factores,
 * Reportería, Orquestación) becomes its own Nest module under src/, wired in
 * here. Nothing but health exists yet.
 *
 * Two things must be in place before the first data-touching module lands:
 * tenant context resolution from the JWT, and Row-Level Security in Postgres.
 * See CLAUDE.md rule #7.
 */
@Module({
  imports: [],
  controllers: [HealthController],
  providers: [],
})
export class AppModule {}
