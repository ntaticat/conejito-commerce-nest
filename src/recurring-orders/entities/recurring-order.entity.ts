import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { createEntitySchema, entitySchemaOptions } from '../../common/schema-options';

export const WEEKDAYS = [0, 1, 2, 3, 4, 5, 6] as const;
export type Weekday = (typeof WEEKDAYS)[number];

@Schema({ _id: false })
export class RecurringOrderItem {
  @Prop({ type: String, required: true })
  productId: string;

  @Prop({ type: Number, required: true })
  quantity: number;

  @Prop({ type: Number, required: true })
  unitPrice: number;
}
export const RecurringOrderItemSchema =
  SchemaFactory.createForClass(RecurringOrderItem);

@Schema(entitySchemaOptions)
export class RecurringOrder {
  @Prop({ type: String, required: true })
  _id: string;

  @Prop({ type: String, required: true })
  companyId: string;

  @Prop({ type: String, required: true })
  customerId: string;

  @Prop({ type: [RecurringOrderItemSchema], default: [] })
  items: RecurringOrderItem[];

  @Prop({ type: [Number], enum: WEEKDAYS, default: [] })
  daysOfWeek: Weekday[];

  @Prop({ required: true })
  active: boolean;

  @Prop({ required: true })
  updatedAt: number;
}

export type RecurringOrderDocument = RecurringOrder & Document;
export const RecurringOrderSchema = createEntitySchema(RecurringOrder);
RecurringOrderSchema.index({ companyId: 1 });
RecurringOrderSchema.index({ customerId: 1 });
