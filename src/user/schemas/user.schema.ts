/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable-next-line @typescript-eslint/no-unsafe-argument */

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, SchemaTypes } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { Exclude, instanceToPlain } from 'class-transformer';
import { USER_ROLES } from 'src/utils/constants';
import { WalletDocument } from 'src/wallet/schema/wallet.schema';

export type UserDocument = HydratedDocument<User>;

@Schema({
  timestamps: true,
})
export class User {
  @Prop({
    required: true,
    unique: true,
  })
  email: string;

  @Exclude()
  @Prop({
    required: true,
  })
  password: string;

  @Prop({
    required: true,
  })
  firstName: string;

  @Prop({
    required: true,
  })
  lastName: string;

  @Prop({
    default: false,
  })
  isEmailVerified: boolean;

  @Prop({
    required: true,
    enum: Object.values(USER_ROLES),
    default: USER_ROLES.USER,
  })
  role: USER_ROLES;

  @Prop()
  referralCode: string;

  @Prop({
    type: SchemaTypes.ObjectId,
    ref: 'Wallet',
  })
  wallet: WalletDocument;

  @Prop({
    type: Number,
    default: 0,
    min: 0,
  })
  balance: number;

  @Prop({ default: false })
  isDeleted: boolean;

  comparePassword: (password) => Promise<boolean>;

  toJSON() {
    return instanceToPlain(this);
  }
}

export const UserSchema = SchemaFactory.createForClass(User);

UserSchema.methods.comparePassword = async function (password) {
  const result = await bcrypt.compare(password, this.password);
  return result;
};

UserSchema.pre('save', function () {
  console.log(this);
  if (!this.isModified('password')) return;

  bcrypt.genSalt(5, (err, salt) => {
    if (err) throw err;
    bcrypt.hash(this.password, salt, (err, hash) => {
      if (err) throw err;
      this.password = hash;
    });
  });
});

UserSchema.pre('updateOne', async function () {
  // generate a salt
  // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
  const doc = await this.model.findOne(this.getQuery());
  bcrypt.genSalt(5, (err, salt) => {
    if (err) throw err;

    bcrypt.hash(doc.password, salt, (err, hash) => {
      if (err) throw err;
      doc.password = hash;
    });
  });
});

UserSchema.pre('find', function () {
  this.where({ isDeleted: false });
});

UserSchema.pre('findOne', function () {
  this.where({ isDeleted: false });
});
