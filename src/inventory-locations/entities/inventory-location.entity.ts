import { Prop, Schema } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { createEntitySchema, entitySchemaOptions } from '../../common/schema-options';

export const LOCATION_TYPES = ['primary', 'secondary'] as const;
export type LocationType = (typeof LOCATION_TYPES)[number];

@Schema(entitySchemaOptions)
export class InventoryLocation {
  @Prop({ type: String, required: true })
  _id: string;

  @Prop({ type: String, required: true })
  companyId: string;

  @Prop({ type: String, enum: LOCATION_TYPES, required: true })
  type: LocationType;

  @Prop({ type: String, required: false, default: null })
  ownerUserId?: string | null;

  @Prop({ required: true, minlength: 1 })
  name: string;

  @Prop({ required: true })
  updatedAt: number;

  @Prop({ default: false })
  deleted: boolean;
}

export type InventoryLocationDocument = InventoryLocation & Document;
export const InventoryLocationSchema = createEntitySchema(InventoryLocation);
InventoryLocationSchema.index({ companyId: 1 });
InventoryLocationSchema.index({ ownerUserId: 1 });
