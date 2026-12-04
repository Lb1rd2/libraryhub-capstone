import { ArrayNotEmpty, ArrayUnique, IsArray, IsInt } from 'class-validator';

export class CreateBorrowRequestDto {
  @IsArray()
  @ArrayNotEmpty()
  @ArrayUnique()
  @IsInt({ each: true })
  bookIds: number[];
}