import { Prop, Schema } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { createEntitySchema, entitySchemaOptions } from '../../common/schema-options';

export const MOVEMENT_TYPES = ['entry', 'exit'] as const;
export type MovementType = (typeof MOVEMENT_TYPES)[number];

export const MOVEMENT_REASONS = [
  'production',
  'purchase',
  'adjustment',
  'sale',
  'order_fulfillment',
  'waste',
  'expired',
  'shortage',
  'lost',
  'stolen',
  'transfer_out',
  'transfer_in',
] as const;
export type MovementReason = (typeof MOVEMENT_REASONS)[number];

@Schema(entitySchemaOptions)
export class InventoryMovement {
  @Prop({ type: String, required: true })
  _id: string;

  @Prop({ type: String, required: true })
  companyId: string;

  @Prop({ type: String, required: true })
  locationId: string;

  @Prop({ type: String, required: true })
  productId: string;

  @Prop({ type: String, enum: MOVEMENT_TYPES, required: true })
  type: MovementType;

  @Prop({ type: String, enum: MOVEMENT_REASONS, required: true })
  reason: MovementReason;

  @Prop({ type: Number, required: true, min: 0 })
  quantity: number;

  @Prop({ required: true })
  affectsStock: boolean;

  @Prop({ type: String, required: false, default: null })
  note?: string | null;

  @Prop({ type: String, required: false, default: null })
  relatedSaleId?: string | null;

  @Prop({ type: String, required: false, default: null })
  relatedOrderId?: string | null;

  @Prop({ type: String, required: false, default: null })
  transferGroupId?: string | null;

  @Prop({ type: Number, required: true })
  deviceCreatedAt: number;

  // La asigna el backend al crear — a diferencia de deviceCreatedAt, que
  // manda el cliente y refleja la hora (potencialmente offline) del
  // dispositivo que generó la acción.
  @Prop({ type: Number, required: false, default: null })
  serverCreatedAt?: number | null;

  @Prop({ type: String, required: true })
  createdByUserId: string;

  @Prop({ required: true })
  updatedAt: number;

  @Prop({ default: false })
  deleted: boolean;
}

export type InventoryMovementDocument = InventoryMovement & Document;
export const InventoryMovementSchema = createEntitySchema(InventoryMovement);
InventoryMovementSchema.index({ companyId: 1 });
InventoryMovementSchema.index({ locationId: 1 });
InventoryMovementSchema.index({ transferGroupId: 1 });
