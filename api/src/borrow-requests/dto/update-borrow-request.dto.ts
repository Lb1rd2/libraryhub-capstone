import { IsEnum } from 'class-validator';
import { BorrowStatus } from '../../generated/prisma/client';

export class UpdateBorrowRequestDto {
  @IsEnum(BorrowStatus)
  status: BorrowStatus;
}