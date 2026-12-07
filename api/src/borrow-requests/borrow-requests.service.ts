import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { BorrowStatus } from '../generated/prisma/client';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { calculateFine } from './fine-calculator';

const LOAN_DAYS = 14;
const FINE_PER_DAY = 50;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

const ALLOWED: Record<BorrowStatus, BorrowStatus[]> = {
  PENDING: [BorrowStatus.APPROVED, BorrowStatus.REJECTED],
  APPROVED: [BorrowStatus.RETURNED],
  REJECTED: [],
  RETURNED: [],
};

@Injectable()
export class BorrowRequestsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async create(userId: number, dto: CreateBorrowRequestDto) {
    const books = await this.prisma.book.findMany({
      where: { id: { in: dto.bookIds } },
    });
    if (books.length !== dto.bookIds.length) {
      throw new NotFoundException('One or more books were not found');
    }

    const unavailable = books.filter((book) => book.availableCopies < 1);
    if (unavailable.length > 0) {
      const titles = unavailable.map((book) => book.title).join(', ');
      throw new BadRequestException(`No copies left of: ${titles}`);
    }

    return this.prisma.$transaction(
      dto.bookIds.map((bookId) =>
        this.prisma.borrowRequest.create({
          data: { userId, bookId },
          include: { book: true },
        }),
      ),
    );
  }

  findMine(userId: number) {
    return this.prisma.borrowRequest.findMany({
      where: { userId },
      include: { book: true },
      orderBy: { requestedAt: 'desc' },
    });
  }

  findAll(status?: BorrowStatus) {
    return this.prisma.borrowRequest.findMany({
      where: status ? { status } : {},
      include: {
        book: true,
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: { requestedAt: 'desc' },
    });
  }

  async update(id: number, status: BorrowStatus, actorId: number) {
    const updated = await this.applyUpdate(id, status);
    await this.audit.record(actorId, status, 'BorrowRequest', id, `Status changed to ${status}`);
    return updated;
  }

  private async applyUpdate(id: number, status: BorrowStatus) {
    const request = await this.prisma.borrowRequest.findUnique({
      where: { id },
      include: { book: true },
    });
    if (!request) {
      throw new NotFoundException(`Borrow request ${id} not found`);
    }
    if (!ALLOWED[request.status].includes(status)) {
      throw new BadRequestException(
        `Cannot change a ${request.status} request to ${status}`,
      );
    }

    if (status === BorrowStatus.APPROVED) {
      if (request.book.availableCopies < 1) {
        throw new BadRequestException('No copies available');
      }
      const dueDate = new Date(Date.now() + LOAN_DAYS * MS_PER_DAY);
      const [updated] = await this.prisma.$transaction([
        this.prisma.borrowRequest.update({
          where: { id },
          data: { status, dueDate },
        }),
        this.prisma.book.update({
          where: { id: request.bookId },
          data: { availableCopies: { decrement: 1 } },
        }),
      ]);
      return updated;
    }

    if (status === BorrowStatus.RETURNED) {
      const returnedAt = new Date();
      const fineAmount = request.dueDate
        ? calculateFine(request.dueDate, returnedAt, FINE_PER_DAY)
        : 0;
      const [updated] = await this.prisma.$transaction([
        this.prisma.borrowRequest.update({
          where: { id },
          data: { status, returnedAt, fineAmount },
        }),
        this.prisma.book.update({
          where: { id: request.bookId },
          data: { availableCopies: { increment: 1 } },
        }),
      ]);
      return updated;
    }

    return this.prisma.borrowRequest.update({
      where: { id },
      data: { status },
    });
  }
}
