import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { ERole } from '@/common';
import { HydratedDocument } from 'mongoose';

export type UserDocument = HydratedDocument<User>;

@Schema({
  timestamps: true,
})
export class User {
  @Prop({ required: false })
  firstName?: string;

  @Prop({ required: false })
  lastName?: string;

  @Prop({ required: true })
  username: string;

  @Prop({ required: true })
  password: string;

  @Prop({ required: true })
  email: string;

  @Prop({
    required: true,
    type: [{ type: String, enum: ERole }],
    default: [ERole.ACCOUNTANT],
  })
  role: ERole[];

  createdAt?: Date;
  updatedAt?: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);
