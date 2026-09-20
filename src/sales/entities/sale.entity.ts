import { Prop, Schema } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { createEntitySchema, entitySchemaOptions } from '../../common/schema-options';

@Schema(entitySchemaOptions)
export class Sale {
  @Prop({ type: String, required: true })
  _id: string;

  @Prop({ type: String, required: true })
  companyId: string;

  @Prop({ type: String, required: true })
  shiftId: string;

  @Prop({ type: String, required: true })
  productId: string;

  @Prop({ type: Number, required: true, min: 0 })
  quantity: number;

  @Prop({ type: Number, required: true, min: 0 })
  unitPrice: number;

  @Prop({ type: Number, required: true, min: 0 })
  total: number;

  @Prop({ type: Number, required: true })
  soldAt: number;

  @Prop({ required: true })
  updatedAt: number;

  @Prop({ default: false })
  deleted: boolean;
}

export type SaleDocument = Sale & Document;
export const SaleSchema = createEntitySchema(Sale);
SaleSchema.index({ companyId: 1 });
SaleSchema.index({ shiftId: 1 });
