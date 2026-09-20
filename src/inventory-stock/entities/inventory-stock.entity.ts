import { Prop, Schema } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { createEntitySchema, entitySchemaOptions } from '../../common/schema-options';

@Schema(entitySchemaOptions)
export class InventoryStock {
  // `${locationId}_${productId}` — se calcula en el backend (ver
  // InventoryStockService.upsertDelta), no lo manda el cliente.
  @Prop({ type: String, required: true })
  _id: string;

  @Prop({ type: String, required: true })
  companyId: string;

  @Prop({ type: String, required: true })
  locationId: string;

  @Prop({ type: String, required: true })
  productId: string;

  @Prop({ type: Number, required: true, default: 0 })
  quantity: number;

  @Prop({ required: true })
  updatedAt: number;
}

export type InventoryStockDocument = InventoryStock & Document;
export const InventoryStockSchema = createEntitySchema(InventoryStock);
InventoryStockSchema.index({ companyId: 1 });
InventoryStockSchema.index({ locationId: 1 });
InventoryStockSchema.index({ locationId: 1, productId: 1 });
