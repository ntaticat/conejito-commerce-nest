import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ShiftProductsService } from './shift-products.service';
import { ShiftProductsController } from './shift-products.controller';
import {
  ShiftProduct,
  ShiftProductSchema,
} from './entities/shift-product.entity';

@Module({
  controllers: [ShiftProductsController],
  providers: [ShiftProductsService],
  imports: [
    MongooseModule.forFeature([
      { name: ShiftProduct.name, schema: ShiftProductSchema },
    ]),
  ],
})
export class ShiftProductsModule {}
