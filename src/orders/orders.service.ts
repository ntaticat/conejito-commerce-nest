import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuthTokenPayload } from '../auth/auth-token-payload';
import { assertCompanyMembership } from '../auth/company-access';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { Order, OrderDocument } from './entities/order.entity';

@Injectable()
export class OrdersService {
  constructor(
    @InjectModel(Order.name) private readonly orderModel: Model<OrderDocument>,
  ) {}

  async create(createOrderDto: CreateOrderDto, user: AuthTokenPayload) {
    assertCompanyMembership(user, createOrderDto.companyId);

    const { id, ...data } = createOrderDto;
    return this.orderModel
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
    customerId?: string,
    updatedAfter?: number,
  ) {
    assertCompanyMembership(user, companyId);

    const filter: Record<string, unknown> = { companyId };
    if (customerId) filter.customerId = customerId;
    if (updatedAfter !== undefined) filter.updatedAt = { $gt: updatedAfter };
    return this.orderModel.find(filter).exec();
  }

  async findOne(id: string, user: AuthTokenPayload) {
    const order = await this.orderModel.findById(id).exec();
    if (!order) throw new NotFoundException(`Order ${id} not found`);
    assertCompanyMembership(user, order.companyId);
    return order;
  }

  async update(
    id: string,
    updateOrderDto: UpdateOrderDto,
    user: AuthTokenPayload,
  ) {
    const existing = await this.orderModel.findById(id).exec();
    if (!existing) throw new NotFoundException(`Order ${id} not found`);
    assertCompanyMembership(user, existing.companyId);

    return this.orderModel
      .findByIdAndUpdate(
        id,
        { $set: updateOrderDto },
        { new: true, runValidators: true },
      )
      .exec();
  }
}
