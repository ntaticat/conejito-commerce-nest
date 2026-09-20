import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseFilters,
} from '@nestjs/common';
import { InventoryStockService } from './inventory-stock.service';
import { UpsertDeltaDto } from './dto/upsert-delta.dto';
import { MongoExceptionFilter } from '../filters/mongoExceptions.filter';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { AuthTokenPayload } from '../auth/auth-token-payload';

@Controller('inventory-stock')
@UseFilters(MongoExceptionFilter)
export class InventoryStockController {
  constructor(private readonly inventoryStockService: InventoryStockService) {}

  @Post('delta')
  upsertDelta(
    @Body() dto: UpsertDeltaDto,
    @CurrentUser() user: AuthTokenPayload,
  ) {
    return this.inventoryStockService.upsertDelta(dto, user);
  }

  @Get()
  findAll(
    @Query('companyId') companyId: string,
    @CurrentUser() user: AuthTokenPayload,
    @Query('locationId') locationId?: string,
    @Query('productId') productId?: string,
  ) {
    return this.inventoryStockService.findAll(
      companyId,
      user,
      locationId,
      productId,
    );
  }

  @Get(':id')
  findOne(@Param('id') id: string, @CurrentUser() user: AuthTokenPayload) {
    return this.inventoryStockService.findOne(id, user);
  }
}
