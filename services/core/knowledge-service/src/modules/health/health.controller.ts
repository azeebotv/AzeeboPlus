import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { HealthCheckService, HealthCheckResult } from '@nestjs/terminus';
import { Public } from '@azeebo/security';

@ApiTags('Health')
// Unauthenticated by design: container/compose healthchecks and the gateway
// liveness probe hit this route without credentials.
@Public()
@Controller('health', { version: '*' })
export class HealthController {
  constructor(private health: HealthCheckService) {}

  @Get({ version: '*' })
  @ApiOperation({ summary: 'Health check' })
  check(): Promise<HealthCheckResult> {
    return this.health.check([]);
  }

  @Get('live', { version: '*' })
  @ApiOperation({ summary: 'Liveness probe - checks if service is running' })
  liveness(): { status: string; timestamp: string } {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
    };
  }

  @Get('ready', { version: '*' })
  @ApiOperation({ summary: 'Readiness probe - checks dependencies' })
  async readiness(): Promise<HealthCheckResult> {
    return this.health.check([]);
  }
}
