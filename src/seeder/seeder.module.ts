import { Module } from '@nestjs/common';
import { SeederService } from './seeder.service';
import { UserModule } from '../user/user.module';
import { SettingsModule } from '../settings/settings.module';

@Module({
  imports: [UserModule, SettingsModule],
  providers: [SeederService],
  exports: [SeederService],
})
export class SeederModule {}
