import { Prop, Schema } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { createEntitySchema, entitySchemaOptions } from '../../common/schema-options';

@Schema(entitySchemaOptions)
export class Customer {
  @Prop({ type: String, required: true })
  _id: string;

  @Prop({ type: String, required: true })
  companyId: string;

  @Prop({ required: true, minlength: 1 })
  name: string;

  @Prop({ type: String, required: false, default: null })
  notes?: string | null;

  @Prop({ type: String, required: false, default: null })
  mapsUrl?: string | null;

  @Prop({ required: true })
  active: boolean;

  @Prop({ required: true })
  updatedAt: number;
}

export type CustomerDocument = Customer & Document;
export const CustomerSchema = createEntitySchema(Customer);
CustomerSchema.index({ companyId: 1 });
