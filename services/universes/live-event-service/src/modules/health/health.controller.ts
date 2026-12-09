import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { Public } from '@azeebo/security';
import { HealthCheck, HealthCheckService, HealthCheckResult, PrismaHealthIndicator } from '@nestjs/terminus';
import { PrismaService } from '../database/prisma.service.js';

// Public: liveness/readiness probes must work without a JWT. The global
// ServiceAuthGuard was turning /health into 401 for this service alone —
// every one of the 28 peer services decorates its health controller
// @Public(), which is why only this one failed orchestrator probes.
@Public()
@ApiTags('Health')
@Controller('health', { version: '*' })
export class HealthController {
  constructor(
    private health: HealthCheckService,
    private prismaHealth: PrismaHealthIndicator,
    private prisma: PrismaService
  ) {}

  @Get({ version: '*' })
  @HealthCheck()
  @ApiOperation({ summary: 'Health check endpoint' })
  check() {
    return this.health.check([() => this.prismaHealth.pingCheck('database', this.prisma)]);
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
  @HealthCheck()
  @ApiOperation({ summary: 'Readiness probe - checks dependencies' })
  async readiness(): Promise<HealthCheckResult> {
    return this.health.check([() => this.prismaHealth.pingCheck('database', this.prisma)]);
  }
}
