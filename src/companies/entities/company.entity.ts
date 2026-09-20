import { Prop, Schema } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { createEntitySchema, entitySchemaOptions } from '../../common/schema-options';

@Schema(entitySchemaOptions)
export class Company {
  @Prop({ type: String, required: true })
  _id: string;

  @Prop({ required: true, minlength: 1 })
  name: string;

  @Prop({ type: String, required: true })
  ownerId: string;

  @Prop({ required: true })
  updatedAt: number;
}

export type CompanyDocument = Company & Document;
export const CompanySchema = createEntitySchema(Company);
