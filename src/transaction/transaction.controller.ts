import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { TransactionService } from './transaction.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { RequireRoles } from 'src/auth/decorators/roles.decorator';
import { USER_ROLES } from 'src/utils/constants';
import { ApiBearerAuth } from '@nestjs/swagger';

@UseGuards(JwtAuthGuard, RolesGuard)
@RequireRoles(USER_ROLES.STAFF, USER_ROLES.ADMIN, USER_ROLES.SUPER_ADMIN)
@ApiBearerAuth()
@Controller('transaction')
export class TransactionController {
  constructor(private readonly transactionService: TransactionService) {}

  @Post()
  async create(@Body() createTransactionDto: CreateTransactionDto) {
    const data = await this.transactionService.create(createTransactionDto);
    return {
      success: true,
      message: 'Transaction created successfully',
      data,
    };
  }

  @Get()
  async findAll() {
    const data = await this.transactionService.findAll();
    return {
      success: true,
      message: 'Transactions fetched successfully',
      data,
    };
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const data = await this.transactionService.findOne(id);
    return {
      success: true,
      message: 'Transaction fetched successfully',
      data,
    };
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateTransactionDto: UpdateTransactionDto,
  ) {
    const data = this.transactionService.update(id, updateTransactionDto);
    return {
      success: true,
      message: 'Transaction updated successfully',
      data,
    };
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    await this.transactionService.remove(id);
    return {
      success: true,
      message: 'Transaction deleted successfully',
    };
  }
}
