import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { MembershipsService } from './memberships.service';
import { MembershipsController } from './memberships.controller';
import { Membership, MembershipSchema } from './entities/membership.entity';
import {
  InventoryLocation,
  InventoryLocationSchema,
} from '../inventory-locations/entities/inventory-location.entity';
import {
  InventoryStock,
  InventoryStockSchema,
} from '../inventory-stock/entities/inventory-stock.entity';

@Module({
  controllers: [MembershipsController],
  providers: [MembershipsService],
  imports: [
    MongooseModule.forFeature([
      { name: Membership.name, schema: MembershipSchema },
      { name: InventoryLocation.name, schema: InventoryLocationSchema },
      { name: InventoryStock.name, schema: InventoryStockSchema },
    ]),
  ],
})
export class MembershipsModule {}
