import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { WalletService } from './wallet.service';
import { CreateWalletDto } from './dto/create-wallet.dto';
import { UpdateWalletDto } from './dto/update-wallet.dto';
import { CreditWalletDto } from './dto/credit-wallet.dto';
import { DebitWalletDto } from './dto/debit-wallet.dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { ApiBearerAuth } from '@nestjs/swagger';
import { UserService } from 'src/user/user.service';

@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@Controller('wallet')
export class WalletController {
  constructor(
    private readonly walletService: WalletService,
    private readonly userService: UserService,
  ) {}

  @Post(':userId')
  async create(
    @Param('userId') userId: string,
    @Body() createWalletDto: CreateWalletDto,
  ) {
    const user = await this.userService.findOne(userId);
    const data = await this.walletService.create(user, createWalletDto);
    return {
      success: true,
      message: 'Wallet created successfully',
      data: data,
    };
  }

  @Get()
  async findAll() {
    const data = await this.walletService.findAll();
    return {
      success: true,
      message: 'Wallets retrieved successfully',
      data: data,
    };
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const data = await this.walletService.findOne(id);
    return {
      success: true,
      message: 'Wallet retrieved successfully',
      data: data,
    };
  }

  @Get('user/:userId')
  async findByUserId(@Param('userId') userId: string) {
    const data = await this.walletService.findByUserId(userId);
    return {
      success: true,
      message: 'Wallet retrieved successfully',
      data: data,
    };
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateWalletDto: UpdateWalletDto,
  ) {
    const data = await this.walletService.update(id, updateWalletDto);
    return {
      success: true,
      message: 'Wallet updated successfully',
      data: data,
    };
  }

  @Post(':id/credit')
  @HttpCode(HttpStatus.OK)
  async credit(
    @Param('id') id: string,
    @Body() creditWalletDto: CreditWalletDto,
  ) {
    const data = await this.walletService.credit(id, creditWalletDto.amount);
    return {
      success: true,
      message: 'Wallet credited successfully',
      data: data,
    };
  }

  @Post(':id/debit')
  @HttpCode(HttpStatus.OK)
  async debit(@Param('id') id: string, @Body() debitWalletDto: DebitWalletDto) {
    const data = await this.walletService.debit(id, debitWalletDto.amount);
    return {
      success: true,
      message: 'Wallet debited successfully',
      data: data,
    };
  }

  @Patch(':id/disable')
  async disable(@Param('id') id: string) {
    const data = await this.walletService.disable(id);
    return {
      success: true,
      message: 'Wallet disabled successfully',
      data: data,
    };
  }

  @Patch(':id/enable')
  async enable(@Param('id') id: string) {
    const data = await this.walletService.enable(id);
    return {
      success: true,
      message: 'Wallet enabled successfully',
      data: data,
    };
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    const data = await this.walletService.remove(id);
    return {
      success: true,
      message: 'Wallet deleted successfully',
      data: data,
    };
  }

  @Delete(':id/hard')
  @HttpCode(HttpStatus.NO_CONTENT)
  async hardDelete(@Param('id') id: string) {
    await this.walletService.hardDelete(id);
    return {
      success: true,
      message: 'Wallet permanently deleted',
    };
  }
}
