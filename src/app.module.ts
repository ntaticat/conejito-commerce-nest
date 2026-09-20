import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { MongooseModule } from '@nestjs/mongoose';
import { ProductsModule } from './products/products.module';
import { CategoriesModule } from './categories/categories.module';
import { CompaniesModule } from './companies/companies.module';
import { UsersModule } from './users/users.module';
import { MembershipsModule } from './memberships/memberships.module';
import { AuthModule } from './auth/auth.module';
import { CustomersModule } from './customers/customers.module';
import { OrdersModule } from './orders/orders.module';
import { RecurringOrdersModule } from './recurring-orders/recurring-orders.module';
import { InventoryLocationsModule } from './inventory-locations/inventory-locations.module';
import { InventoryMovementsModule } from './inventory-movements/inventory-movements.module';
import { InventoryStockModule } from './inventory-stock/inventory-stock.module';
import { InventoryTransferGroupsModule } from './inventory-transfer-groups/inventory-transfer-groups.module';
import { SalesModule } from './sales/sales.module';
import { ShiftsModule } from './shifts/shifts.module';
import { ShiftProductsModule } from './shift-products/shift-products.module';
import { ProductImagesModule } from './product-images/product-images.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ChangeEventsListener } from './common/change-events.listener';
import { RequestContextInterceptor } from './common/request-context.interceptor';
import { RealtimeModule } from './realtime/realtime.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    // Groundwork event-driven: EventEmitterModule es @Global(), así que
    // EventEmitter2/@OnEvent() quedan disponibles en cualquier módulo sin
    // wiring adicional. Ver common/change-events*.ts.
    EventEmitterModule.forRoot(),
    MongooseModule.forRootAsync({
      useFactory: async (configService: ConfigService) => {
        const mongodbUri = configService.get<string>('MONGODB_URI');

        if (!mongodbUri) {
          throw new Error('MONGODB_URI environment variable is not set');
        }

        return {
          uri: mongodbUri,
          maxPoolSize: 10,
          minPoolSize: 2,
          maxIdleTimeMS: 30000,
          serverSelectionTimeoutMS: 5000,
          socketTimeoutMS: 45000,
          heartbeatFrequencyMS: 10000,
          authSource: 'admin',
        };
      },
      inject: [ConfigService],
    }),
    AuthModule,
    ProductsModule,
    CategoriesModule,
    CompaniesModule,
    UsersModule,
    MembershipsModule,
    CustomersModule,
    OrdersModule,
    RecurringOrdersModule,
    InventoryLocationsModule,
    InventoryMovementsModule,
    InventoryStockModule,
    InventoryTransferGroupsModule,
    SalesModule,
    ShiftsModule,
    ShiftProductsModule,
    ProductImagesModule,
    RealtimeModule,
  ],
  providers: [
    ChangeEventsListener,
    { provide: APP_INTERCEPTOR, useClass: RequestContextInterceptor },
  ],
})
export class AppModule {}
