import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, SchemaTypes } from 'mongoose';
import { UserDocument } from 'src/user/schemas/user.schema';

export type TransactionDocument = HydratedDocument<Transaction>;
@Schema({
  timestamps: true,
})
export class Transaction {
  @Prop({
    type: Number,
    required: true,
    default: 0,
    min: 0,
  })
  amount: number;

  @Prop()
  refferalCode: string;

  @Prop({
    type: SchemaTypes.ObjectId,
    ref: 'User',
  })
  refferedBy: UserDocument;

  @Prop()
  deletedAt: Date;

  createdAt: Date;
  updatedAt: Date;
}

export const TransactionSchema = SchemaFactory.createForClass(Transaction);

// Exclude soft-deleted transactions from queries
TransactionSchema.pre('find', function () {
  this.where({ deletedAt: null });
});

TransactionSchema.pre('findOne', function () {
  this.where({ deletedAt: null });
});
