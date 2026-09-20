import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { RecurringOrdersService } from './recurring-orders.service';
import { RecurringOrdersController } from './recurring-orders.controller';
import {
  RecurringOrder,
  RecurringOrderSchema,
} from './entities/recurring-order.entity';

@Module({
  controllers: [RecurringOrdersController],
  providers: [RecurringOrdersService],
  imports: [
    MongooseModule.forFeature([
      { name: RecurringOrder.name, schema: RecurringOrderSchema },
    ]),
  ],
})
export class RecurringOrdersModule {}
