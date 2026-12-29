import { Module } from '@nestjs/common';
import { AcdpAdminController } from './acdp-admin.controller';
import { AcdpAdminService } from './acdp-admin.service';

@Module({
  controllers: [AcdpAdminController],
  providers: [AcdpAdminService],
})
export class AcdpAdminModule {}
