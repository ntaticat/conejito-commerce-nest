import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { InventoryLocationsService } from './inventory-locations.service';
import { InventoryLocationsController } from './inventory-locations.controller';
import {
  InventoryLocation,
  InventoryLocationSchema,
} from './entities/inventory-location.entity';

@Module({
  controllers: [InventoryLocationsController],
  providers: [InventoryLocationsService],
  imports: [
    MongooseModule.forFeature([
      { name: InventoryLocation.name, schema: InventoryLocationSchema },
    ]),
  ],
})
export class InventoryLocationsModule {}
