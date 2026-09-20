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
import { ShiftsService } from './shifts.service';
import { CreateShiftDto } from './dto/create-shift.dto';
import { UpdateShiftDto } from './dto/update-shift.dto';
import { MongoExceptionFilter } from '../filters/mongoExceptions.filter';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { AuthTokenPayload } from '../auth/auth-token-payload';

@Controller('shifts')
@UseFilters(MongoExceptionFilter)
export class ShiftsController {
  constructor(private readonly shiftsService: ShiftsService) {}

  @Post()
  create(@Body() dto: CreateShiftDto, @CurrentUser() user: AuthTokenPayload) {
    return this.shiftsService.create(dto, user);
  }

  @Get()
  findAll(
    @Query('companyId') companyId: string,
    @CurrentUser() user: AuthTokenPayload,
    @Query('sellerId') sellerId?: string,
    @Query('status') status?: string,
    @Query('updatedAfter') updatedAfter?: string,
  ) {
    return this.shiftsService.findAll(
      companyId,
      user,
      sellerId,
      status,
      updatedAfter !== undefined ? Number(updatedAfter) : undefined,
    );
  }

  @Get(':id')
  findOne(@Param('id') id: string, @CurrentUser() user: AuthTokenPayload) {
    return this.shiftsService.findOne(id, user);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateShiftDto,
    @CurrentUser() user: AuthTokenPayload,
  ) {
    return this.shiftsService.update(id, dto, user);
  }
}
