import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateSettingDto } from './dto/create-setting.dto';
import { UpdateSettingDto } from './dto/update-setting.dto';
import { Setting, SettingDocument } from './schema/setting.schema';

@Injectable()
export class SettingsService {
  constructor(
    @InjectModel(Setting.name) private settingModel: Model<SettingDocument>,
  ) {}

  async create(createSettingDto: CreateSettingDto): Promise<Setting> {
    const existingSetting = await this.settingModel
      .findOne({ key: createSettingDto.key })
      .exec();
    if (existingSetting) {
      throw new ConflictException(
        `Setting with key '${createSettingDto.key}' already exists`,
      );
    }

    const newSetting = new this.settingModel(createSettingDto);
    return newSetting.save();
  }

  async findAll(): Promise<Setting[]> {
    return this.settingModel.find().exec();
  }

  async findOne(id: string): Promise<Setting> {
    const setting = await this.settingModel.findById(id).exec();
    if (!setting) {
      throw new NotFoundException(`Setting with ID '${id}' not found`);
    }
    return setting;
  }

  async findByKey(key: string): Promise<Setting> {
    const setting = await this.settingModel.findOne({ key }).exec();
    if (!setting) {
      throw new NotFoundException(`Setting with key '${key}' not found`);
    }
    return setting;
  }

  async update(
    id: string,
    updateSettingDto: UpdateSettingDto,
  ): Promise<Setting> {
    if (updateSettingDto.key) {
      const existingSetting = await this.settingModel
        .findOne({
          key: updateSettingDto.key,
          _id: { $ne: id },
        })
        .exec();
      if (existingSetting) {
        throw new ConflictException(
          `Setting with key '${updateSettingDto.key}' already exists`,
        );
      }
    }

    const updatedSetting = await this.settingModel
      .findByIdAndUpdate(id, updateSettingDto, { new: true })
      .exec();

    if (!updatedSetting) {
      throw new NotFoundException(`Setting with ID '${id}' not found`);
    }
    return updatedSetting;
  }

  async remove(id: string): Promise<Setting> {
    const deletedSetting = await this.settingModel
      .findByIdAndUpdate(id, { isDeleted: true }, { new: true })
      .exec();

    if (!deletedSetting) {
      throw new NotFoundException(`Setting with ID '${id}' not found`);
    }
    return deletedSetting;
  }

  async createOrUpdate(
    key: string,
    value: string,
    description?: string,
  ): Promise<Setting> {
    const existingSetting = await this.settingModel.findOne({ key }).exec();

    if (existingSetting) {
      existingSetting.value = value;
      if (description) existingSetting.description = description;
      return existingSetting.save();
    }

    const newSetting = new this.settingModel({ key, value, description });
    return newSetting.save();
  }
}
