import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseFilters,
} from '@nestjs/common';
import { InventoryTransferGroupsService } from './inventory-transfer-groups.service';
import { CreateInventoryTransferGroupDto } from './dto/create-inventory-transfer-group.dto';
import { UpdateInventoryTransferGroupDto } from './dto/update-inventory-transfer-group.dto';
import { MongoExceptionFilter } from '../filters/mongoExceptions.filter';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { AuthTokenPayload } from '../auth/auth-token-payload';

@Controller('inventory-transfer-groups')
@UseFilters(MongoExceptionFilter)
export class InventoryTransferGroupsController {
  constructor(
    private readonly inventoryTransferGroupsService: InventoryTransferGroupsService,
  ) {}

  @Post()
  create(
    @Body() dto: CreateInventoryTransferGroupDto,
    @CurrentUser() user: AuthTokenPayload,
  ) {
    return this.inventoryTransferGroupsService.create(dto, user);
  }

  @Get()
  findAll(
    @Query('companyId') companyId: string,
    @CurrentUser() user: AuthTokenPayload,
    @Query('pendingForLocation') pendingForLocation?: string,
    @Query('updatedAfter') updatedAfter?: string,
  ) {
    return this.inventoryTransferGroupsService.findAll(
      companyId,
      user,
      pendingForLocation,
      updatedAfter !== undefined ? Number(updatedAfter) : undefined,
    );
  }

  @Get(':id')
  findOne(@Param('id') id: string, @CurrentUser() user: AuthTokenPayload) {
    return this.inventoryTransferGroupsService.findOne(id, user);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateInventoryTransferGroupDto,
    @CurrentUser() user: AuthTokenPayload,
  ) {
    return this.inventoryTransferGroupsService.update(id, dto, user);
  }
}
