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
import { ShiftProductsService } from './shift-products.service';
import { CreateShiftProductDto } from './dto/create-shift-product.dto';
import { IncrementSoldDto } from './dto/increment-sold.dto';
import { UpdateShiftProductDto } from './dto/update-shift-product.dto';
import { MongoExceptionFilter } from '../filters/mongoExceptions.filter';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { AuthTokenPayload } from '../auth/auth-token-payload';

@Controller('shift-products')
@UseFilters(MongoExceptionFilter)
export class ShiftProductsController {
  constructor(private readonly shiftProductsService: ShiftProductsService) {}

  @Post()
  create(
    @Body() dto: CreateShiftProductDto,
    @CurrentUser() user: AuthTokenPayload,
  ) {
    return this.shiftProductsService.create(dto, user);
  }

  @Get()
  findAll(
    @Query('companyId') companyId: string,
    @CurrentUser() user: AuthTokenPayload,
    @Query('shiftId') shiftId?: string,
    @Query('updatedAfter') updatedAfter?: string,
  ) {
    return this.shiftProductsService.findAll(
      companyId,
      user,
      shiftId,
      updatedAfter !== undefined ? Number(updatedAfter) : undefined,
    );
  }

  @Get(':id')
  findOne(@Param('id') id: string, @CurrentUser() user: AuthTokenPayload) {
    return this.shiftProductsService.findOne(id, user);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateShiftProductDto,
    @CurrentUser() user: AuthTokenPayload,
  ) {
    return this.shiftProductsService.update(id, dto, user);
  }

  @Patch(':id/increment-sold')
  incrementSold(
    @Param('id') id: string,
    @Body() dto: IncrementSoldDto,
    @CurrentUser() user: AuthTokenPayload,
  ) {
    return this.shiftProductsService.incrementSold(id, dto, user);
  }
}
