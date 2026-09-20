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
import { MembershipsService } from './memberships.service';
import { CreateMembershipDto } from './dto/create-membership.dto';
import { UpdateMembershipDto } from './dto/update-membership.dto';
import { MongoExceptionFilter } from '../filters/mongoExceptions.filter';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { AuthTokenPayload } from '../auth/auth-token-payload';

@Controller('memberships')
@UseFilters(MongoExceptionFilter)
export class MembershipsController {
  constructor(private readonly membershipsService: MembershipsService) {}

  @Post()
  create(
    @Body() createMembershipDto: CreateMembershipDto,
    @CurrentUser() user: AuthTokenPayload,
  ) {
    return this.membershipsService.create(createMembershipDto, user);
  }

  @Get()
  findMany(
    @CurrentUser() user: AuthTokenPayload,
    @Query('companyId') companyId?: string,
    @Query('userId') userId?: string,
  ) {
    return this.membershipsService.findMany(user, companyId, userId);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @CurrentUser() user: AuthTokenPayload) {
    return this.membershipsService.findOne(id, user);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateMembershipDto: UpdateMembershipDto,
    @CurrentUser() user: AuthTokenPayload,
  ) {
    return this.membershipsService.update(id, updateMembershipDto, user);
  }
}
