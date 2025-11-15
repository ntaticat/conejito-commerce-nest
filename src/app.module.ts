import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ProductsModule } from './products/products.module';
import { CategoriesModule } from './categories/categories.module';
import { PricesModule } from './prices/prices.module';

@Module({
  imports: [
    ProductsModule,
    MongooseModule.forRoot(process.env.MONGODB_URI),
    CategoriesModule,
    PricesModule,
  ],
})
export class AppModule {}
