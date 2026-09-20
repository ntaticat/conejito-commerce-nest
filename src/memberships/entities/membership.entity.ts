import { Prop, Schema } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { createEntitySchema, entitySchemaOptions } from '../../common/schema-options';

export const MEMBER_ROLES = ['owner', 'admin', 'seller'] as const;
export type MemberRole = (typeof MEMBER_ROLES)[number];

@Schema(entitySchemaOptions)
export class Membership {
  @Prop({ type: String, required: true })
  _id: string;

  @Prop({ type: String, required: true })
  companyId: string;

  @Prop({ type: String, required: true })
  userId: string;

  @Prop({ type: [String], enum: MEMBER_ROLES, default: [] })
  role: MemberRole[];

  @Prop({ required: true })
  active: boolean;

  @Prop({ required: true })
  updatedAt: number;
}

export type MembershipDocument = Membership & Document;
export const MembershipSchema = createEntitySchema(Membership);
MembershipSchema.index({ companyId: 1 });
MembershipSchema.index({ userId: 1 });
MembershipSchema.index({ companyId: 1, userId: 1 });
