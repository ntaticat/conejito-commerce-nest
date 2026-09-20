import { Prop, Schema } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { createEntitySchema, entitySchemaOptions } from '../../common/schema-options';

@Schema(entitySchemaOptions)
export class Category {
  @Prop({ type: String, required: true })
  _id: string;

  @Prop({ type: String, required: true })
  companyId: string;

  @Prop({ required: true, minlength: 1 })
  name: string;

  @Prop({ type: String, required: false, default: null })
  color?: string | null;

  @Prop({ required: true })
  updatedAt: number;

  @Prop({ default: false })
  deleted: boolean;
}

export type CategoryDocument = Category & Document;
export const CategorySchema = createEntitySchema(Category);
CategorySchema.index({ companyId: 1 });
CategorySchema.index({ deleted: 1 });
