import { IsNotEmpty, IsNumber, Min } from 'class-validator';

export class CreditWalletDto {
  @IsNotEmpty()
  @IsNumber()
  @Min(0.01, { message: 'Amount must be greater than zero' })
  amount: number;
}
