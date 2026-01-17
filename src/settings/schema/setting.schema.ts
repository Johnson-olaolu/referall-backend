import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type SettingDocument = HydratedDocument<Setting>;

@Schema({ timestamps: true })
export class Setting {
  @Prop({
    required: true,
    unique: true,
  })
  key: string;

  @Prop({
    required: true,
  })
  value: string;

  @Prop()
  description: string;

  @Prop({ default: false })
  isDeleted: boolean;
}

export const SettingSchema = SchemaFactory.createForClass(Setting);

SettingSchema.pre('find', function () {
  this.where({ isDeleted: false });
});

SettingSchema.pre('findOne', function () {
  this.where({ isDeleted: false });
});
