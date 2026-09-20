import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuthTokenPayload } from '../auth/auth-token-payload';
import { assertCompanyMembership } from '../auth/company-access';
import { CreateShiftDto } from './dto/create-shift.dto';
import { UpdateShiftDto } from './dto/update-shift.dto';
import { Shift, ShiftDocument } from './entities/shift.entity';

@Injectable()
export class ShiftsService {
  constructor(
    @InjectModel(Shift.name) private readonly shiftModel: Model<ShiftDocument>,
  ) {}

  async create(dto: CreateShiftDto, user: AuthTokenPayload) {
    assertCompanyMembership(user, dto.companyId);

    const { id, ...data } = dto;
    return this.shiftModel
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

  // sellerId+status=open cubre getOpenShift() del frontend (cada vendedor
  // tiene, a lo sumo, una jornada abierta a la vez).
  async findAll(
    companyId: string,
    user: AuthTokenPayload,
    sellerId?: string,
    status?: string,
    updatedAfter?: number,
  ) {
    assertCompanyMembership(user, companyId);

    const filter: Record<string, unknown> = { companyId };
    if (sellerId) filter.sellerId = sellerId;
    if (status) filter.status = status;
    if (updatedAfter !== undefined) filter.updatedAt = { $gt: updatedAfter };
    return this.shiftModel.find(filter).exec();
  }

  async findOne(id: string, user: AuthTokenPayload) {
    const shift = await this.shiftModel.findById(id).exec();
    if (!shift) throw new NotFoundException(`Shift ${id} not found`);
    assertCompanyMembership(user, shift.companyId);
    return shift;
  }

  async update(id: string, dto: UpdateShiftDto, user: AuthTokenPayload) {
    const existing = await this.shiftModel.findById(id).exec();
    if (!existing) throw new NotFoundException(`Shift ${id} not found`);
    assertCompanyMembership(user, existing.companyId);

    return this.shiftModel
      .findByIdAndUpdate(id, { $set: dto }, { new: true, runValidators: true })
      .exec();
  }
}
