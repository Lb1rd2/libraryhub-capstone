import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  record(
    actorId: number,
    action: string,
    entity: string,
    entityId: number,
    details?: string,
  ) {
    return this.prisma.auditLog.create({
      data: { actorId, action, entity, entityId, details },
    });
  }

  findAll(limit = 50) {
    return this.prisma.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }
}
