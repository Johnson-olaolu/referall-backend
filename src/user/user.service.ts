import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { InjectModel } from '@nestjs/mongoose';
import { User } from './schemas/user.schema';
import { Model } from 'mongoose';
import { USER_ROLES } from 'src/utils/constants';
import { generateReferralCode } from '../utils/misc';
import { WalletService } from 'src/wallet/wallet.service';

@Injectable()
export class UserService {
  constructor(
    @InjectModel(User.name) private userModel: Model<User>,
    private walletService: WalletService,
  ) {}

  async create(createUserDto: CreateUserDto) {
    const role = createUserDto.role || USER_ROLES.USER;
    const userData: {
      email: string;
      firstName: string;
      lastName: string;
      password: string;
      role: USER_ROLES;
      isEmailVerified: boolean;
      referralCode?: string;
    } = {
      email: createUserDto.email,
      firstName: createUserDto.firstName,
      lastName: createUserDto.lastName,
      password: createUserDto.password,
      role,
      isEmailVerified: createUserDto.isEmailVerified || false,
    };

    // Generate referral code for USER role
    if (role === USER_ROLES.USER) {
      userData.referralCode = generateReferralCode();
    }

    const user = new this.userModel(userData);

    const savedUser = await user.save();

    // Create wallet for the user
    const wallet = await this.walletService.create(savedUser, {});
    savedUser.wallet = wallet;
    return savedUser.save();
  }

  async findAll() {
    const users = await this.userModel.find().exec();
    return users;
  }

  async findOne(id: string) {
    const user = await this.userModel
      .findOne({ _id: id })
      .populate('wallet')
      .exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async findByEmail(email: string) {
    const user = await this.userModel
      .findOne({ email })
      .populate('wallet')
      .exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async findUserByReferralCode(referralCode: string) {
    const user = await this.userModel
      .findOne({ referralCode })
      .populate('wallet')
      .exec();
    console.log(user);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async update(id: string, updateUserDto: UpdateUserDto) {
    const user = await this.findOne(id);
    for (const key in updateUserDto) {
      if (updateUserDto[key] !== undefined) {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        user[key] = updateUserDto[key];
      }
    }
    await user.save();
    return user;
  }

  async remove(id: string) {
    const result = await this.userModel.findOneAndDelete({ _id: id }).exec();
    if (!result) {
      throw new NotFoundException('User not found');
    }

    return true;
  }
}
