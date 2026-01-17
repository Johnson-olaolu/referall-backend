import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateWalletDto } from './dto/create-wallet.dto';
import { UpdateWalletDto } from './dto/update-wallet.dto';
import { Wallet, WalletDocument } from './schema/wallet.schema';
import { UserDocument } from 'src/user/schemas/user.schema';

@Injectable()
export class WalletService {
  constructor(
    @InjectModel(Wallet.name) private walletModel: Model<WalletDocument>,
  ) {}

  async create(user: UserDocument, createWalletDto: CreateWalletDto = {}) {
    // Check if wallet already exists for user
    const existingWallet = await this.walletModel
      .findOne({ 'user._id': user._id, deletedAt: null })
      .exec();

    if (existingWallet) {
      throw new ConflictException('Wallet already exists for this user');
    }

    const wallet = new this.walletModel({ ...createWalletDto, user: user._id });
    const savedWallet = await wallet.save();
    user.wallet = savedWallet;
    await user.save();
    return savedWallet;
  }

  async findAll(): Promise<Wallet[]> {
    return this.walletModel.find().populate('userId').exec();
  }

  async findOne(id: string) {
    const wallet = await this.walletModel
      .findById(id)
      .populate('userId')
      .exec();

    if (!wallet) {
      throw new NotFoundException(`Wallet with ID ${id} not found`);
    }

    return wallet;
  }

  async findByUserId(userId: string) {
    const wallet = await this.walletModel
      .findOne({ user: { _id: userId }, deletedAt: null })
      .populate('user')
      .exec();

    if (!wallet) {
      throw new NotFoundException(`Wallet not found `);
    }

    return wallet;
  }

  async update(id: string, updateWalletDto: UpdateWalletDto) {
    const wallet = await this.walletModel
      .findByIdAndUpdate(id, updateWalletDto, { new: true })
      .exec();

    if (!wallet) {
      throw new NotFoundException(`Wallet with ID ${id} not found`);
    }

    return wallet;
  }

  async remove(id: string) {
    const wallet = await this.walletModel
      .findByIdAndUpdate(id, { deletedAt: new Date() }, { new: true })
      .exec();

    if (!wallet) {
      throw new NotFoundException(`Wallet with ID ${id} not found`);
    }

    return wallet;
  }

  async hardDelete(id: string): Promise<void> {
    const result = await this.walletModel.findByIdAndDelete(id).exec();

    if (!result) {
      throw new NotFoundException(`Wallet with ID ${id} not found`);
    }
  }

  /**
   * Credit wallet - Add funds to the wallet
   * @param walletId - The ID of the wallet to credit
   * @param amount - The amount to credit (must be positive)
   * @returns Updated wallet
   */
  async credit(walletId: string, amount: number) {
    if (amount <= 0) {
      throw new BadRequestException('Credit amount must be greater than zero');
    }

    const wallet = await this.walletModel.findById(walletId).exec();

    if (!wallet) {
      throw new NotFoundException(`Wallet with ID ${walletId} not found`);
    }

    if (!wallet.isActive) {
      throw new BadRequestException('Wallet is not active');
    }

    if (wallet.deletedAt) {
      throw new BadRequestException('Wallet has been deleted');
    }

    wallet.balance += amount;
    return wallet.save();
  }

  /**
   * Debit wallet - Subtract funds from the wallet
   * @param walletId - The ID of the wallet to debit
   * @param amount - The amount to debit (must be positive)
   * @returns Updated wallet
   */
  async debit(walletId: string, amount: number) {
    if (amount <= 0) {
      throw new BadRequestException('Debit amount must be greater than zero');
    }

    const wallet = await this.walletModel.findById(walletId).exec();

    if (!wallet) {
      throw new NotFoundException(`Wallet with ID ${walletId} not found`);
    }

    if (!wallet.isActive) {
      throw new BadRequestException('Wallet is not active');
    }

    if (wallet.deletedAt) {
      throw new BadRequestException('Wallet has been deleted');
    }

    if (wallet.balance < amount) {
      throw new BadRequestException('Insufficient balance');
    }

    wallet.balance -= amount;
    return wallet.save();
  }

  /**
   * Disable wallet - Set isActive to false
   * @param walletId - The ID of the wallet to disable
   * @returns Updated wallet
   */
  async disable(walletId: string) {
    const wallet = await this.walletModel
      .findByIdAndUpdate(walletId, { isActive: false }, { new: true })
      .exec();

    if (!wallet) {
      throw new NotFoundException(`Wallet with ID ${walletId} not found`);
    }

    return wallet;
  }

  /**
   * Enable wallet - Set isActive to true
   * @param walletId - The ID of the wallet to enable
   * @returns Updated wallet
   */
  async enable(walletId: string) {
    const wallet = await this.walletModel
      .findByIdAndUpdate(walletId, { isActive: true }, { new: true })
      .exec();

    if (!wallet) {
      throw new NotFoundException(`Wallet with ID ${walletId} not found`);
    }

    return wallet;
  }
}
