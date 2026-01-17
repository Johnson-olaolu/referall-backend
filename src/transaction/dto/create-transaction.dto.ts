import { IsNumber, IsOptional, IsString, Length } from 'class-validator';

export class CreateTransactionDto {
  @IsNumber()
  amount: number;

  @IsString()
  @Length(8, 8)
  @IsOptional()
  referralCode: string;
}
