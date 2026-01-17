import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { UserService } from '../user/user.service';
import { SettingsService } from '../settings/settings.service';
import { USER_ROLES } from '../utils/constants';

@Injectable()
export class SeederService {
  private readonly logger = new Logger(SeederService.name);

  constructor(
    private readonly userService: UserService,
    private readonly settingsService: SettingsService,
    private readonly configService: ConfigService,
  ) {}

  async seedAll() {
    await this.seedSuperAdmin();
    await this.seedDefaultSettings();
  }

  async seedSuperAdmin() {
    try {
      const email = this.configService.get<string>('SUPER_ADMIN_EMAIL');
      const password = this.configService.get<string>('SUPER_ADMIN_PASSWORD');

      if (!email || !password) {
        this.logger.warn(
          'Super admin credentials not found in environment variables',
        );
        return;
      }

      await this.userService.create({
        email,
        password,
        firstName: 'Super',
        lastName: 'Admin',
        role: USER_ROLES.SUPER_ADMIN,
        isEmailVerified: true,
      });

      this.logger.log(`Super admin created successfully: ${email}`);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`Failed to seed super admin: ${errorMessage}`);
    }
  }

  async seedDefaultSettings() {
    try {
      const defaultSettings = [
        {
          key: 'defaultCurrency',
          value: 'NGN',
          description: 'Default currency for the platform',
        },
        {
          key: 'referralRate',
          value: '5',
          description: 'Referral commission rate in percentage',
        },
      ];

      for (const setting of defaultSettings) {
        await this.settingsService.createOrUpdate(
          setting.key,
          setting.value,
          setting.description,
        );
        this.logger.log(
          `Setting created/updated: ${setting.key} = ${setting.value}`,
        );
      }

      this.logger.log('Default settings seeded successfully');
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`Failed to seed default settings: ${errorMessage}`);
      throw error;
    }
  }
}
