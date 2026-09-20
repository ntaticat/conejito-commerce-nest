import { Prop, Schema } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { createEntitySchema, entitySchemaOptions } from '../../common/schema-options';

export const TRANSFER_STATUSES = ['pending', 'accepted', 'rejected'] as const;
export type TransferStatus = (typeof TRANSFER_STATUSES)[number];

@Schema(entitySchemaOptions)
export class InventoryTransferGroup {
  // == transferGroupId en los InventoryMovement asociados.
  @Prop({ type: String, required: true })
  _id: string;

  @Prop({ type: String, required: true })
  companyId: string;

  @Prop({ type: String, required: true })
  fromLocationId: string;

  @Prop({ type: String, required: true })
  toLocationId: string;

  @Prop({ type: String, enum: TRANSFER_STATUSES, required: true })
  status: TransferStatus;

  @Prop({ type: Number, required: true })
  sentAt: number;

  @Prop({ type: Number, required: false, default: null })
  receivedAt?: number | null;

  @Prop({ required: true })
  updatedAt: number;
}

export type InventoryTransferGroupDocument = InventoryTransferGroup & Document;
export const InventoryTransferGroupSchema = createEntitySchema(
  InventoryTransferGroup,
);
InventoryTransferGroupSchema.index({ companyId: 1 });
InventoryTransferGroupSchema.index({ toLocationId: 1, status: 1 });
