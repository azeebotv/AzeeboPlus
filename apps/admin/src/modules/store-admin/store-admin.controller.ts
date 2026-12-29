import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { StoreAdminService, MerchProductInput } from './store-admin.service';

@Controller('admin/merch')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'superadmin')
export class StoreAdminController {
  constructor(@Inject(StoreAdminService) private readonly storeService: StoreAdminService) {}

  @Get('products')
  listProducts(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('category') category?: string,
    @Query('universe') universe?: string
  ) {
    return this.storeService.listProducts({
      page: Number(page) || 1,
      limit: Number(limit) || 20,
      category: category || undefined,
      universe: universe || undefined,
    });
  }

  @Post('products')
  createProduct(@Body() body: MerchProductInput) {
    return this.storeService.createProduct(body);
  }

  @Patch('products/:id')
  updateProduct(@Param('id') id: string, @Body() body: MerchProductInput) {
    return this.storeService.updateProduct(id, body);
  }

  @Delete('products/:id')
  deleteProduct(@Param('id') id: string) {
    return this.storeService.deleteProduct(id);
  }

  @Get('orders')
  listOrders(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: string
  ) {
    return this.storeService.listOrders({
      page: Number(page) || 1,
      limit: Number(limit) || 20,
      status: status || undefined,
    });
  }

  @Patch('orders/:id/status')
  updateOrderStatus(
    @Param('id') id: string,
    @Body() body: { status?: string; trackingNumber?: string }
  ) {
    return this.storeService.updateOrderStatus(
      id,
      body.status || 'processing',
      body.trackingNumber
    );
  }
}
