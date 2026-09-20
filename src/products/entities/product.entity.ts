import { Prop, Schema } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { createEntitySchema, entitySchemaOptions } from '../../common/schema-options';

@Schema(entitySchemaOptions)
export class Product {
  @Prop({ type: String, required: true })
  _id: string;

  @Prop({ type: String, required: true })
  companyId: string;

  @Prop({ required: true, minlength: 1 })
  name: string;

  @Prop({ type: String, required: false, default: null })
  description?: string | null;

  @Prop({ required: true, min: 0 })
  cost: number;

  @Prop({ required: true, min: 0 })
  price: number;

  @Prop({ type: String, required: false, default: null })
  taxId?: string | null;

  @Prop({ type: String, required: false, default: null })
  imgUrl?: string | null;

  @Prop({ type: [String], default: [] })
  categoryIds: string[];

  @Prop({ required: true })
  updatedAt: number;

  @Prop({ default: false })
  deleted: boolean;
}

export type ProductDocument = Product & Document;
export const ProductSchema = createEntitySchema(Product);
ProductSchema.index({ companyId: 1 });
ProductSchema.index({ categoryIds: 1 });
ProductSchema.index({ deleted: 1 });
