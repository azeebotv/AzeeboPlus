import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '../../generated/prisma';
import { PrismaService } from '../../database/prisma.service';

export interface MerchProductInput {
  name?: string;
  description?: string;
  priceNgn?: number;
  priceCoins?: number;
  images?: string[];
  category?: string;
  universe?: string;
  stockQuantity?: number;
  isActive?: boolean;
  isFeatured?: boolean;
}

@Injectable()
export class StoreAdminService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async listProducts(params: {
    page?: number;
    limit?: number;
    category?: string;
    universe?: string;
  }) {
    const page = Math.max(1, Number(params.page) || 1);
    const limit = Math.min(Math.max(1, Number(params.limit) || 20), 100);
    const where: Prisma.MerchProductWhereInput = {};
    if (params.category) where.category = params.category;
    if (params.universe) where.universe = params.universe;

    const [items, total] = await Promise.all([
      this.prisma.merchProduct.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.merchProduct.count({ where }),
    ]);
    return { success: true, data: { items, total, page, limit } };
  }

  async createProduct(input: MerchProductInput) {
    const product = await this.prisma.merchProduct.create({
      data: {
        name: (input.name || '').trim() || 'Untitled product',
        description: input.description,
        priceNgn: Number(input.priceNgn) || 0,
        priceCoins: input.priceCoins !== undefined ? Number(input.priceCoins) : undefined,
        images: (input.images as unknown as Prisma.InputJsonValue) ?? [],
        category: input.category || 'Apparel',
        universe: input.universe,
        stockQuantity: Number(input.stockQuantity) || 0,
        isActive: input.isActive ?? true,
        isFeatured: input.isFeatured ?? false,
      },
    });
    return { success: true, data: product };
  }

  async updateProduct(id: string, input: MerchProductInput) {
    const existing = await this.prisma.merchProduct.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Product not found');

    const data: Prisma.MerchProductUpdateInput = {};
    if (input.name !== undefined) data.name = input.name;
    if (input.description !== undefined) data.description = input.description;
    if (input.priceNgn !== undefined) data.priceNgn = Number(input.priceNgn) || 0;
    if (input.priceCoins !== undefined) data.priceCoins = Number(input.priceCoins);
    if (input.images !== undefined) data.images = input.images as unknown as Prisma.InputJsonValue;
    if (input.category !== undefined) data.category = input.category;
    if (input.universe !== undefined) data.universe = input.universe;
    if (input.stockQuantity !== undefined) data.stockQuantity = Number(input.stockQuantity) || 0;
    if (input.isActive !== undefined) data.isActive = Boolean(input.isActive);
    if (input.isFeatured !== undefined) data.isFeatured = Boolean(input.isFeatured);

    const product = await this.prisma.merchProduct.update({ where: { id }, data });
    return { success: true, data: product };
  }

  async deleteProduct(id: string) {
    const existing = await this.prisma.merchProduct.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Product not found');
    await this.prisma.merchProduct.delete({ where: { id } });
    return { success: true, data: { id } };
  }

  async listOrders(params: { page?: number; limit?: number; status?: string }) {
    const page = Math.max(1, Number(params.page) || 1);
    const limit = Math.min(Math.max(1, Number(params.limit) || 20), 100);
    const where: Prisma.MerchOrderWhereInput = {};
    if (params.status) where.status = params.status;

    const [items, total] = await Promise.all([
      this.prisma.merchOrder.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.merchOrder.count({ where }),
    ]);
    return { success: true, data: { items, total, page, limit } };
  }

  async updateOrderStatus(id: string, status: string, trackingNumber?: string) {
    const existing = await this.prisma.merchOrder.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Order not found');
    const order = await this.prisma.merchOrder.update({
      where: { id },
      data: {
        status,
        ...(trackingNumber !== undefined ? { trackingNumber } : {}),
      },
    });
    return { success: true, data: order };
  }
}
