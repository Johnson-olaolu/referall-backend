import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';
import { UserDocument } from 'src/user/schemas/user.schema';
import { CURRENCY } from 'src/utils/constants';

export type WalletDocument = HydratedDocument<Wallet>;

@Schema({ timestamps: true })
export class Wallet {
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'User',
  })
  user: UserDocument;

  @Prop({
    type: Number,
    required: true,
    default: 0,
    min: 0,
  })
  balance: number;

  @Prop({
    type: String,
    enum: Object.values(CURRENCY),
    required: true,
    default: CURRENCY.NGN,
  })
  currency: CURRENCY;

  @Prop({
    type: Boolean,
    default: true,
  })
  isActive: boolean;

  @Prop({
    type: Date,
    default: null,
  })
  deletedAt: Date | null;

  createdAt: Date;

  updatedAt: Date;
}

export const WalletSchema = SchemaFactory.createForClass(Wallet);

// Exclude soft-deleted wallets from queries
WalletSchema.pre('find', function () {
  this.where({ deletedAt: null });
});

WalletSchema.pre('findOne', function () {
  this.where({ deletedAt: null });
});
