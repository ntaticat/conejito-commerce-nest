import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuthTokenPayload } from '../auth/auth-token-payload';
import { assertCompanyMembership } from '../auth/company-access';
import { CreateShiftProductDto } from './dto/create-shift-product.dto';
import { IncrementSoldDto } from './dto/increment-sold.dto';
import { UpdateShiftProductDto } from './dto/update-shift-product.dto';
import {
  ShiftProduct,
  ShiftProductDocument,
} from './entities/shift-product.entity';

@Injectable()
export class ShiftProductsService {
  constructor(
    @InjectModel(ShiftProduct.name)
    private readonly shiftProductModel: Model<ShiftProductDocument>,
  ) {}

  async create(dto: CreateShiftProductDto, user: AuthTokenPayload) {
    assertCompanyMembership(user, dto.companyId);

    const { id, ...data } = dto;
    return this.shiftProductModel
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
    return this.shiftProductModel.find(filter).exec();
  }

  async findOne(id: string, user: AuthTokenPayload) {
    const shiftProduct = await this.shiftProductModel.findById(id).exec();
    if (!shiftProduct)
      throw new NotFoundException(`ShiftProduct ${id} not found`);
    assertCompanyMembership(user, shiftProduct.companyId);
    return shiftProduct;
  }

  async update(id: string, dto: UpdateShiftProductDto, user: AuthTokenPayload) {
    const existing = await this.shiftProductModel.findById(id).exec();
    if (!existing) throw new NotFoundException(`ShiftProduct ${id} not found`);
    assertCompanyMembership(user, existing.companyId);

    return this.shiftProductModel
      .findByIdAndUpdate(id, { $set: dto }, { new: true, runValidators: true })
      .exec();
  }

  // Incremento atómico (igual que InventoryStock.upsertDelta): evita el
  // read-modify-write con condición de carrera de un PATCH que lee
  // soldCount, lo suma en el cliente y lo vuelve a mandar.
  async incrementSold(
    id: string,
    dto: IncrementSoldDto,
    user: AuthTokenPayload,
  ) {
    const existing = await this.shiftProductModel.findById(id).exec();
    if (!existing) throw new NotFoundException(`ShiftProduct ${id} not found`);
    assertCompanyMembership(user, existing.companyId);

    return this.shiftProductModel
      .findByIdAndUpdate(
        id,
        { $inc: { soldCount: dto.quantity }, $set: { updatedAt: Date.now() } },
        { new: true, runValidators: true },
      )
      .exec();
  }
}
