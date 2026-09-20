import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuthTokenPayload } from '../auth/auth-token-payload';
import { assertCompanyMembership } from '../auth/company-access';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { Customer, CustomerDocument } from './entities/customer.entity';

@Injectable()
export class CustomersService {
  constructor(
    @InjectModel(Customer.name)
    private readonly customerModel: Model<CustomerDocument>,
  ) {}

  async create(createCustomerDto: CreateCustomerDto, user: AuthTokenPayload) {
    assertCompanyMembership(user, createCustomerDto.companyId);

    const { id, ...data } = createCustomerDto;
    return this.customerModel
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
    updatedAfter?: number,
  ) {
    assertCompanyMembership(user, companyId);

    const filter: Record<string, unknown> = { companyId };
    if (updatedAfter !== undefined) filter.updatedAt = { $gt: updatedAfter };
    return this.customerModel.find(filter).exec();
  }

  async findOne(id: string, user: AuthTokenPayload) {
    const customer = await this.customerModel.findById(id).exec();
    if (!customer) throw new NotFoundException(`Customer ${id} not found`);
    assertCompanyMembership(user, customer.companyId);
    return customer;
  }

  async update(
    id: string,
    updateCustomerDto: UpdateCustomerDto,
    user: AuthTokenPayload,
  ) {
    const existing = await this.customerModel.findById(id).exec();
    if (!existing) throw new NotFoundException(`Customer ${id} not found`);
    assertCompanyMembership(user, existing.companyId);

    return this.customerModel
      .findByIdAndUpdate(
        id,
        { $set: updateCustomerDto },
        { new: true, runValidators: true },
      )
      .exec();
  }
}
