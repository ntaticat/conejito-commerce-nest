import { Prop, Schema } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { createEntitySchema, entitySchemaOptions } from '../../common/schema-options';

@Schema(entitySchemaOptions)
export class ProductImage {
  @Prop({ type: String, required: true })
  _id: string;

  @Prop({ type: String, required: true })
  companyId: string;

  @Prop({ type: String, required: true })
  productId: string;

  // El dominio local guarda un Blob — sobre HTTP/JSON viaja como base64
  // (ver CreateProductImageDto.data). No hay transporte binario/multipart
  // acá a propósito: mantiene el mismo patrón simple del resto del backend.
  @Prop({ type: String, required: true })
  data: string;

  @Prop({ type: String, required: false, default: null })
  contentType?: string | null;

  @Prop({ type: String, required: false, default: null })
  url?: string | null;

  @Prop({ required: true })
  updatedAt: number;

  @Prop({ default: false })
  deleted: boolean;
}

export type ProductImageDocument = ProductImage & Document;
export const ProductImageSchema = createEntitySchema(ProductImage);
ProductImageSchema.index({ companyId: 1 });
ProductImageSchema.index({ productId: 1 });
