import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

// Define el documento que se guardará en MongoDB
@Schema({ collection: 'products' })
export class ProductMongooseDocument extends Document {
  @Prop({ required: true, unique: true })
  name: string;

  @Prop({ required: true, default: '' })
  description: string;

  // Propiedades para el precio de venta (aplanadas)
  @Prop({ required: true, type: Number })
  salePriceAmount: number;

  @Prop({ required: true, type: Number })
  costPriceAmount: number;

  @Prop({ required: true })
  currency: string;

  @Prop({ required: true })
  stock: number;

  @Prop({ required: false })
  imageUrl?: string;
}

export const ProductSchema = SchemaFactory.createForClass(
  ProductMongooseDocument,
);
