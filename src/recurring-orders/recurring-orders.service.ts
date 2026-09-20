import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuthTokenPayload } from '../auth/auth-token-payload';
import { assertCompanyMembership } from '../auth/company-access';
import { CreateRecurringOrderDto } from './dto/create-recurring-order.dto';
import { UpdateRecurringOrderDto } from './dto/update-recurring-order.dto';
import {
  RecurringOrder,
  RecurringOrderDocument,
} from './entities/recurring-order.entity';

@Injectable()
export class RecurringOrdersService {
  constructor(
    @InjectModel(RecurringOrder.name)
    private readonly recurringOrderModel: Model<RecurringOrderDocument>,
  ) {}

  async create(
    createRecurringOrderDto: CreateRecurringOrderDto,
    user: AuthTokenPayload,
  ) {
    assertCompanyMembership(user, createRecurringOrderDto.companyId);

    const { id, ...data } = createRecurringOrderDto;
    return this.recurringOrderModel
      .findByIdAndUpdate(
        id,
        { $set: data },
        {
          upsert: true,
          new: true,
          setDefaultsOnInsert: true,
          runValidators: true,
        },
      )
      .exec();
  }

  async findAll(
    companyId: string,
    user: AuthTokenPayload,
    activeOnly?: boolean,
    updatedAfter?: number,
  ) {
    assertCompanyMembership(user, companyId);

    const filter: Record<string, unknown> = { companyId };
    if (activeOnly) filter.active = true;
    if (updatedAfter !== undefined) filter.updatedAt = { $gt: updatedAfter };
    return this.recurringOrderModel.find(filter).exec();
  }

  async findOne(id: string, user: AuthTokenPayload) {
    const recurringOrder = await this.recurringOrderModel.findById(id).exec();
    if (!recurringOrder)
      throw new NotFoundException(`RecurringOrder ${id} not found`);
    assertCompanyMembership(user, recurringOrder.companyId);
    return recurringOrder;
  }

  async update(
    id: string,
    updateRecurringOrderDto: UpdateRecurringOrderDto,
    user: AuthTokenPayload,
  ) {
    const existing = await this.recurringOrderModel.findById(id).exec();
    if (!existing)
      throw new NotFoundException(`RecurringOrder ${id} not found`);
    assertCompanyMembership(user, existing.companyId);

    return this.recurringOrderModel
      .findByIdAndUpdate(
        id,
        { $set: updateRecurringOrderDto },
        { new: true, runValidators: true },
      )
      .exec();
  }
}
