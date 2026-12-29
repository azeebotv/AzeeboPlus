import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { AcdpAdminService } from './acdp-admin.service';

@Controller('admin/acdp')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'superadmin')
export class AcdpAdminController {
  constructor(@Inject(AcdpAdminService) private readonly acdpService: AcdpAdminService) {}

  @Get('packages')
  listPackages(@Query('page') page?: string, @Query('limit') limit?: string) {
    return this.acdpService.listPackages(Number(page) || 1, Number(limit) || 20);
  }

  @Post('packages/:id/validate')
  validatePackage(@Param('id') id: string) {
    return this.acdpService.validatePackage(id);
  }

  @Post('packages/:id/approve')
  approvePackage(@Param('id') id: string) {
    return this.acdpService.approvePackage(id);
  }

  @Post('packages/:id/reject')
  rejectPackage(@Param('id') id: string, @Body() body: { reason?: string }) {
    return this.acdpService.rejectPackage(id, body?.reason);
  }
}
