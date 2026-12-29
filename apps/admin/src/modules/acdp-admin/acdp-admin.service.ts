import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '../../generated/prisma';
import { PrismaService } from '../../database/prisma.service';

type AcdpStatus = 'draft' | 'under_review' | 'compliant' | 'rejected' | 'published';

export interface AcdpPackageItem {
  id: string;
  contentId: string;
  title: string;
  universe: string;
  version: string;
  status: AcdpStatus;
  universeFitScore: number;
  masterVideoValid: boolean;
  verticalDerivativeValid: boolean;
  audioTracksValid: boolean;
  subtitlesValid: boolean;
  talentClearanceStatus: 'cleared' | 'pending' | 'flagged';
  aiDisclosureStatus: 'disclosed' | 'not_applicable' | 'undisclosed';
  components: Array<{
    component: string;
    status: 'valid' | 'invalid' | 'missing' | 'warning';
    details?: string;
  }>;
  submittedAt: string;
  submittedBy: string;
}

@Injectable()
export class AcdpAdminService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  private meta(value: unknown): Record<string, unknown> {
    return value && typeof value === 'object' && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : {};
  }

  private mapPackage(item: {
    id: string;
    title: string;
    status: string;
    metadata: unknown;
    createdAt: Date;
    creator?: { displayName?: string | null; email?: string | null } | null;
    universe?: { name?: string | null; displayName?: string | null } | null;
  }): AcdpPackageItem {
    const meta = this.meta(item.metadata);
    const acdp = this.meta(meta['acdp']);

    let status: AcdpStatus;
    if (item.status === 'published') status = 'published';
    else if (item.status === 'rejected') status = 'rejected';
    else if (item.status === 'draft') status = 'draft';
    else if (item.status === 'compliant') status = 'compliant';
    else status = 'under_review';

    const flag = (key: string, fallback: boolean): boolean =>
      typeof acdp[key] === 'boolean' ? (acdp[key] as boolean) : fallback;

    const fitRaw = acdp['universeFitScore'];
    const universeFitScore =
      typeof fitRaw === 'number' ? fitRaw : Number(fitRaw) || (status === 'published' ? 90 : 75);

    const bool = (value: boolean): 'valid' | 'invalid' => (value ? 'valid' : 'invalid');

    return {
      id: item.id,
      contentId: item.id,
      title: item.title,
      universe: item.universe?.displayName || item.universe?.name || 'Unassigned',
      version: typeof acdp['version'] === 'string' ? (acdp['version'] as string) : '1.0',
      status,
      universeFitScore,
      masterVideoValid: flag('masterVideoValid', Boolean(meta['mediaUrl'])),
      verticalDerivativeValid: flag('verticalDerivativeValid', false),
      audioTracksValid: flag('audioTracksValid', true),
      subtitlesValid: flag('subtitlesValid', false),
      talentClearanceStatus:
        (acdp['talentClearanceStatus'] as AcdpPackageItem['talentClearanceStatus']) || 'pending',
      aiDisclosureStatus:
        (acdp['aiDisclosureStatus'] as AcdpPackageItem['aiDisclosureStatus']) || 'not_applicable',
      components: [
        {
          component: 'master_video',
          status: bool(flag('masterVideoValid', Boolean(meta['mediaUrl']))),
        },
        { component: 'subtitles', status: bool(flag('subtitlesValid', false)) },
      ],
      submittedAt: item.createdAt.toISOString(),
      submittedBy: item.creator?.displayName || item.creator?.email || 'system',
    };
  }

  private async loadPackage(id: string): Promise<AcdpPackageItem> {
    const item = await this.prisma.contentItem.findUnique({
      where: { id },
      include: {
        creator: { select: { displayName: true, email: true } },
        universe: { select: { name: true, displayName: true } },
      },
    });
    if (!item) throw new NotFoundException('ACDP package not found');
    return this.mapPackage(item);
  }

  async listPackages(page = 1, limit = 20) {
    const safePage = Math.max(1, Number(page) || 1);
    const safeLimit = Math.min(Math.max(1, Number(limit) || 20), 100);
    const where: Prisma.ContentItemWhereInput = { status: { not: 'archived' } };

    const [rows, total] = await Promise.all([
      this.prisma.contentItem.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (safePage - 1) * safeLimit,
        take: safeLimit,
        include: {
          creator: { select: { displayName: true, email: true } },
          universe: { select: { name: true, displayName: true } },
        },
      }),
      this.prisma.contentItem.count({ where }),
    ]);

    return {
      success: true,
      data: {
        items: rows.map((r) => this.mapPackage(r)),
        total,
        page: safePage,
        limit: safeLimit,
      },
    };
  }

  async validatePackage(id: string) {
    const pkg = await this.loadPackage(id);
    const errors: string[] = [];
    const warnings: string[] = [];
    if (!pkg.masterVideoValid) errors.push('Master video is missing or invalid');
    if (!pkg.audioTracksValid) errors.push('Audio loudness check failed');
    if (!pkg.verticalDerivativeValid) warnings.push('Vertical derivative not present');
    if (!pkg.subtitlesValid) warnings.push('Subtitles/captions missing');
    if (pkg.universeFitScore < 70) warnings.push('Universe fit score below 70%');

    return {
      success: true,
      data: {
        packageId: pkg.id,
        isCompliant: errors.length === 0,
        universeFitScore: pkg.universeFitScore,
        errors,
        warnings,
      },
    };
  }

  async approvePackage(id: string) {
    await this.loadPackage(id);
    const updated = await this.prisma.contentItem.update({
      where: { id },
      data: { status: 'published', publishedAt: new Date() },
    });
    return { success: true, data: { id: updated.id, status: updated.status } };
  }

  async rejectPackage(id: string, reason?: string) {
    const pkg = await this.loadPackage(id);
    const item = await this.prisma.contentItem.findUnique({ where: { id } });
    const meta = this.meta(item?.metadata);
    const acdp = { ...this.meta(meta['acdp']), rejectionReason: reason || '' };
    const updated = await this.prisma.contentItem.update({
      where: { id },
      data: {
        status: 'rejected',
        metadata: { ...meta, acdp } as Prisma.InputJsonValue,
      },
    });
    return {
      success: true,
      data: { id: pkg.id, status: updated.status, reason: reason || null },
    };
  }
}
