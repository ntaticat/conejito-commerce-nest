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
import { InventoryLocationsService } from './inventory-locations.service';
import { CreateInventoryLocationDto } from './dto/create-inventory-location.dto';
import { UpdateInventoryLocationDto } from './dto/update-inventory-location.dto';
import { MongoExceptionFilter } from '../filters/mongoExceptions.filter';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { AuthTokenPayload } from '../auth/auth-token-payload';

@Controller('inventory-locations')
@UseFilters(MongoExceptionFilter)
export class InventoryLocationsController {
  constructor(
    private readonly inventoryLocationsService: InventoryLocationsService,
  ) {}

  @Post()
  create(
    @Body() dto: CreateInventoryLocationDto,
    @CurrentUser() user: AuthTokenPayload,
  ) {
    return this.inventoryLocationsService.create(dto, user);
  }

  @Get()
  findAll(
    @Query('companyId') companyId: string,
    @CurrentUser() user: AuthTokenPayload,
    @Query('type') type?: string,
    @Query('ownerUserId') ownerUserId?: string,
    @Query('updatedAfter') updatedAfter?: string,
  ) {
    return this.inventoryLocationsService.findAll(
      companyId,
      user,
      type,
      ownerUserId,
      updatedAfter !== undefined ? Number(updatedAfter) : undefined,
    );
  }

  @Get(':id')
  findOne(@Param('id') id: string, @CurrentUser() user: AuthTokenPayload) {
    return this.inventoryLocationsService.findOne(id, user);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateInventoryLocationDto,
    @CurrentUser() user: AuthTokenPayload,
  ) {
    return this.inventoryLocationsService.update(id, dto, user);
  }
}
