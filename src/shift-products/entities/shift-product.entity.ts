import { Prop, Schema } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { createEntitySchema, entitySchemaOptions } from '../../common/schema-options';

@Schema(entitySchemaOptions)
export class ShiftProduct {
  @Prop({ type: String, required: true })
  _id: string;

  @Prop({ type: String, required: true })
  companyId: string;

  @Prop({ type: String, required: true })
  shiftId: string;

  @Prop({ type: String, required: true })
  productId: string;

  @Prop({ type: Number, required: true, min: 0 })
  initialStock: number;

  @Prop({ type: Number, required: true, min: 0, default: 0 })
  soldCount: number;

  @Prop({ required: true })
  updatedAt: number;

  @Prop({ default: false })
  deleted: boolean;
}

export type ShiftProductDocument = ShiftProduct & Document;
export const ShiftProductSchema = createEntitySchema(ShiftProduct);
ShiftProductSchema.index({ companyId: 1 });
ShiftProductSchema.index({ shiftId: 1 });
