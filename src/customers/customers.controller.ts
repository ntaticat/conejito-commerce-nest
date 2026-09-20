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
import { CustomersService } from './customers.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { MongoExceptionFilter } from '../filters/mongoExceptions.filter';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { AuthTokenPayload } from '../auth/auth-token-payload';

@Controller('customers')
@UseFilters(MongoExceptionFilter)
export class CustomersController {
  constructor(private readonly customersService: CustomersService) {}

  @Post()
  create(
    @Body() createCustomerDto: CreateCustomerDto,
    @CurrentUser() user: AuthTokenPayload,
  ) {
    return this.customersService.create(createCustomerDto, user);
  }

  @Get()
  findAll(
    @Query('companyId') companyId: string,
    @CurrentUser() user: AuthTokenPayload,
    @Query('updatedAfter') updatedAfter?: string,
  ) {
    return this.customersService.findAll(
      companyId,
      user,
      updatedAfter !== undefined ? Number(updatedAfter) : undefined,
    );
  }

  @Get(':id')
  findOne(@Param('id') id: string, @CurrentUser() user: AuthTokenPayload) {
    return this.customersService.findOne(id, user);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateCustomerDto: UpdateCustomerDto,
    @CurrentUser() user: AuthTokenPayload,
  ) {
    return this.customersService.update(id, updateCustomerDto, user);
  }
}
