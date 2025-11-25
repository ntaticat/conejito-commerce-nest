import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ProductSchema } from './repositories/schemas/product.schema';
import { ProductController } from './controllers/product.controller';
import { RegisterNewProductUseCase } from 'src/application/inventory/use-cases/register-new-product.use-case';
import { PRODUCT_REPOSITORY } from 'src/domain/inventory/repositories/i-product.repository';
import { ProductMongooseRepository } from './repositories/product.mongoose.repository';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: 'Product', schema: ProductSchema }]),
  ],
  controllers: [ProductController],
  providers: [
    RegisterNewProductUseCase,
    {
      provide: PRODUCT_REPOSITORY,
      useClass: ProductMongooseRepository,
    },
  ],
})
export class InventoryModule {}
