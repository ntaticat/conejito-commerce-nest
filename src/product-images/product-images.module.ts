import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ProductImagesService } from './product-images.service';
import { ProductImagesController } from './product-images.controller';
import {
  ProductImage,
  ProductImageSchema,
} from './entities/product-image.entity';

@Module({
  controllers: [ProductImagesController],
  providers: [ProductImagesService],
  imports: [
    MongooseModule.forFeature([
      { name: ProductImage.name, schema: ProductImageSchema },
    ]),
  ],
})
export class ProductImagesModule {}
