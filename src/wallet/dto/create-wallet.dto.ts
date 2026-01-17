import { IsEnum, IsNumber, IsOptional, Min } from 'class-validator';
import { CURRENCY } from 'src/utils/constants';

export class CreateWalletDto {
  @IsOptional()
  @IsNumber()
  @Min(0)
  balance?: number;

  @IsOptional()
  @IsEnum(CURRENCY)
  currency?: CURRENCY;
}
