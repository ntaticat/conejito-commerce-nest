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
import { RecurringOrdersService } from './recurring-orders.service';
import { CreateRecurringOrderDto } from './dto/create-recurring-order.dto';
import { UpdateRecurringOrderDto } from './dto/update-recurring-order.dto';
import { MongoExceptionFilter } from '../filters/mongoExceptions.filter';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { AuthTokenPayload } from '../auth/auth-token-payload';

@Controller('recurring-orders')
@UseFilters(MongoExceptionFilter)
export class RecurringOrdersController {
  constructor(
    private readonly recurringOrdersService: RecurringOrdersService,
  ) {}

  @Post()
  create(
    @Body() createRecurringOrderDto: CreateRecurringOrderDto,
    @CurrentUser() user: AuthTokenPayload,
  ) {
    return this.recurringOrdersService.create(createRecurringOrderDto, user);
  }

  @Get()
  findAll(
    @Query('companyId') companyId: string,
    @CurrentUser() user: AuthTokenPayload,
    @Query('active') active?: string,
    @Query('updatedAfter') updatedAfter?: string,
  ) {
    return this.recurringOrdersService.findAll(
      companyId,
      user,
      active === 'true',
      updatedAfter !== undefined ? Number(updatedAfter) : undefined,
    );
  }

  @Get(':id')
  findOne(@Param('id') id: string, @CurrentUser() user: AuthTokenPayload) {
    return this.recurringOrdersService.findOne(id, user);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateRecurringOrderDto: UpdateRecurringOrderDto,
    @CurrentUser() user: AuthTokenPayload,
  ) {
    return this.recurringOrdersService.update(
      id,
      updateRecurringOrderDto,
      user,
    );
  }
}
