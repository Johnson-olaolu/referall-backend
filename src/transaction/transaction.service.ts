import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Transaction } from './schemas/transaction.schema';
import { Model } from 'mongoose';
import { UserService } from 'src/user/user.service';
import { SettingsService } from 'src/settings/settings.service';
import { WalletService } from 'src/wallet/wallet.service';

@Injectable()
export class TransactionService {
  constructor(
    @InjectModel(Transaction.name) private transactionModel: Model<Transaction>,
    private userService: UserService,
    private settingsService: SettingsService,
    private walletService: WalletService,
  ) {}
  async create(createTransactionDto: CreateTransactionDto) {
    const transaction = new this.transactionModel({
      amount: createTransactionDto.amount,
    });
    if (createTransactionDto.referralCode) {
      const user = await this.userService.findUserByReferralCode(
        createTransactionDto.referralCode,
      );
      console.log(user);
      const rate = (await this.settingsService.findByKey('referralRate')).value;
      const bonus = transaction.amount * (parseFloat(rate) / 100);
      await this.walletService.credit(user.wallet.id, bonus);
      transaction.referralCode = createTransactionDto.referralCode;
      transaction.referredBy = user;
    }
    return await transaction.save();
  }

  async findAll() {
    const transactions = await this.transactionModel
      .find()
      .populate('referredBy')
      .exec();
    return transactions;
  }

  async findOne(id: string) {
    const transaction = await this.transactionModel
      .findOne({
        _id: id,
      })
      .populate('referredBy')
      .exec();
    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }
    return transaction;
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  update(id: string, updateTransactionDto: UpdateTransactionDto) {}

  async remove(id: string) {
    const result = await this.transactionModel.updateOne(
      { _id: id },
      {
        deletedAt: new Date(),
      },
    );
    if (result.modifiedCount === 0) {
      throw new NotFoundException('Transaction not found');
    }
    return true;
  }
}
