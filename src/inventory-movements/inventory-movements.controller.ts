import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseFilters,
} from '@nestjs/common';
import { InventoryMovementsService } from './inventory-movements.service';
import { CreateInventoryMovementDto } from './dto/create-inventory-movement.dto';
import { MongoExceptionFilter } from '../filters/mongoExceptions.filter';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { AuthTokenPayload } from '../auth/auth-token-payload';

@Controller('inventory-movements')
@UseFilters(MongoExceptionFilter)
export class InventoryMovementsController {
  constructor(
    private readonly inventoryMovementsService: InventoryMovementsService,
  ) {}

  @Post()
  create(
    @Body() dto: CreateInventoryMovementDto,
    @CurrentUser() user: AuthTokenPayload,
  ) {
    return this.inventoryMovementsService.create(dto, user);
  }

  @Get()
  findAll(
    @Query('companyId') companyId: string,
    @CurrentUser() user: AuthTokenPayload,
    @Query('locationId') locationId?: string,
    @Query('transferGroupId') transferGroupId?: string,
    @Query('reason') reason?: string,
    @Query('updatedAfter') updatedAfter?: string,
  ) {
    return this.inventoryMovementsService.findAll(
      companyId,
      user,
      locationId,
      transferGroupId,
      reason,
      updatedAfter !== undefined ? Number(updatedAfter) : undefined,
    );
  }

  @Get(':id')
  findOne(@Param('id') id: string, @CurrentUser() user: AuthTokenPayload) {
    return this.inventoryMovementsService.findOne(id, user);
  }
}
