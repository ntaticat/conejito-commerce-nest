import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuthTokenPayload } from '../auth/auth-token-payload';
import { assertCompanyMembership } from '../auth/company-access';
import { CreateSaleDto } from './dto/create-sale.dto';
import { UpdateSaleDto } from './dto/update-sale.dto';
import { Sale, SaleDocument } from './entities/sale.entity';

@Injectable()
export class SalesService {
  constructor(
    @InjectModel(Sale.name) private readonly saleModel: Model<SaleDocument>,
  ) {}

  async create(dto: CreateSaleDto, user: AuthTokenPayload) {
    assertCompanyMembership(user, dto.companyId);

    const { id, ...data } = dto;
    return this.saleModel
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
    shiftId?: string,
    updatedAfter?: number,
  ) {
    assertCompanyMembership(user, companyId);

    const filter: Record<string, unknown> = { companyId };
    if (shiftId) filter.shiftId = shiftId;
    if (updatedAfter !== undefined) filter.updatedAt = { $gt: updatedAfter };
    return this.saleModel.find(filter).exec();
  }

  async findOne(id: string, user: AuthTokenPayload) {
    const sale = await this.saleModel.findById(id).exec();
    if (!sale) throw new NotFoundException(`Sale ${id} not found`);
    assertCompanyMembership(user, sale.companyId);
    return sale;
  }

  async update(id: string, dto: UpdateSaleDto, user: AuthTokenPayload) {
    const existing = await this.saleModel.findById(id).exec();
    if (!existing) throw new NotFoundException(`Sale ${id} not found`);
    assertCompanyMembership(user, existing.companyId);

    return this.saleModel
      .findByIdAndUpdate(id, { $set: dto }, { new: true, runValidators: true })
      .exec();
  }
}
