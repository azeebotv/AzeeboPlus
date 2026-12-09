import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { HealthCheckService, HealthCheckResult } from '@nestjs/terminus';

@ApiTags('Health')
@Controller('health', { version: '*' })
export class HealthController {
  constructor(private health: HealthCheckService) {}

  @Get({ version: '*' })
  @ApiOperation({ summary: 'Health check' })
  check(): Promise<HealthCheckResult> {
    return this.health.check([]);
  }
}
