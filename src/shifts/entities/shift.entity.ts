import { Prop, Schema } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { createEntitySchema, entitySchemaOptions } from '../../common/schema-options';

export const SHIFT_STATUSES = ['open', 'closed'] as const;
export type ShiftStatus = (typeof SHIFT_STATUSES)[number];

@Schema(entitySchemaOptions)
export class Shift {
  @Prop({ type: String, required: true })
  _id: string;

  @Prop({ type: String, required: true })
  companyId: string;

  @Prop({ type: String, required: true })
  sellerId: string;

  @Prop({ type: String, required: true })
  locationId: string;

  @Prop({ type: String, enum: SHIFT_STATUSES, required: true })
  status: ShiftStatus;

  @Prop({ type: Number, required: true })
  openedAt: number;

  @Prop({ type: Number, required: false, default: null })
  closedAt?: number | null;

  @Prop({ required: true })
  updatedAt: number;

  @Prop({ default: false })
  deleted: boolean;
}

export type ShiftDocument = Shift & Document;
export const ShiftSchema = createEntitySchema(Shift);
ShiftSchema.index({ companyId: 1 });
ShiftSchema.index({ sellerId: 1, status: 1 });
