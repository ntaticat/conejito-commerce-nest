import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { InventoryTransferGroupsService } from './inventory-transfer-groups.service';
import { InventoryTransferGroupsController } from './inventory-transfer-groups.controller';
import {
  InventoryTransferGroup,
  InventoryTransferGroupSchema,
} from './entities/inventory-transfer-group.entity';

@Module({
  controllers: [InventoryTransferGroupsController],
  providers: [InventoryTransferGroupsService],
  imports: [
    MongooseModule.forFeature([
      {
        name: InventoryTransferGroup.name,
        schema: InventoryTransferGroupSchema,
      },
    ]),
  ],
})
export class InventoryTransferGroupsModule {}
