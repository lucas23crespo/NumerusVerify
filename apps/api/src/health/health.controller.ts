import { Controller, Get } from '@nestjs/common';

/**
 * Liveness probe for Cloud Run. Deliberately touches nothing: it must stay
 * green while the database is unreachable, otherwise a transient Cloud SQL
 * blip cycles every container.
 */
@Controller('health')
export class HealthController {
  @Get()
  check(): { status: 'ok' } {
    return { status: 'ok' };
  }
}
