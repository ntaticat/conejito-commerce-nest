import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { InventoryMovementsService } from './inventory-movements.service';
import { InventoryMovementsController } from './inventory-movements.controller';
import {
  InventoryMovement,
  InventoryMovementSchema,
} from './entities/inventory-movement.entity';

@Module({
  controllers: [InventoryMovementsController],
  providers: [InventoryMovementsService],
  imports: [
    MongooseModule.forFeature([
      { name: InventoryMovement.name, schema: InventoryMovementSchema },
    ]),
  ],
})
export class InventoryMovementsModule {}
