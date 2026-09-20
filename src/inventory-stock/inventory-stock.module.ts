import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { InventoryStockService } from './inventory-stock.service';
import { InventoryStockController } from './inventory-stock.controller';
import {
  InventoryStock,
  InventoryStockSchema,
} from './entities/inventory-stock.entity';

@Module({
  controllers: [InventoryStockController],
  providers: [InventoryStockService],
  imports: [
    MongooseModule.forFeature([
      { name: InventoryStock.name, schema: InventoryStockSchema },
    ]),
  ],
})
export class InventoryStockModule {}
