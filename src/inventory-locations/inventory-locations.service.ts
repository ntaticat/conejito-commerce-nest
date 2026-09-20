import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuthTokenPayload } from '../auth/auth-token-payload';
import { assertCompanyMembership } from '../auth/company-access';
import { CreateInventoryLocationDto } from './dto/create-inventory-location.dto';
import { UpdateInventoryLocationDto } from './dto/update-inventory-location.dto';
import {
  InventoryLocation,
  InventoryLocationDocument,
} from './entities/inventory-location.entity';
import { buildCompanyScopeFilter } from '../common/company-scope-filter';

@Injectable()
export class InventoryLocationsService {
  constructor(
    @InjectModel(InventoryLocation.name)
    private readonly locationModel: Model<InventoryLocationDocument>,
  ) {}

  async create(dto: CreateInventoryLocationDto, user: AuthTokenPayload) {
    assertCompanyMembership(user, dto.companyId);

    const { id, ...data } = dto;
    return this.locationModel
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
    type?: string,
    ownerUserId?: string,
    updatedAfter?: number,
  ) {
    assertCompanyMembership(user, companyId);

    const filter = buildCompanyScopeFilter(companyId, updatedAfter);
    if (type) filter.type = type;
    if (ownerUserId) filter.ownerUserId = ownerUserId;
    return this.locationModel.find(filter).exec();
  }

  async findOne(id: string, user: AuthTokenPayload) {
    const location = await this.locationModel.findById(id).exec();
    if (!location)
      throw new NotFoundException(`InventoryLocation ${id} not found`);
    assertCompanyMembership(user, location.companyId);
    return location;
  }

  async update(
    id: string,
    dto: UpdateInventoryLocationDto,
    user: AuthTokenPayload,
  ) {
    const existing = await this.locationModel.findById(id).exec();
    if (!existing)
      throw new NotFoundException(`InventoryLocation ${id} not found`);
    assertCompanyMembership(user, existing.companyId);

    return this.locationModel
      .findByIdAndUpdate(id, { $set: dto }, { new: true, runValidators: true })
      .exec();
  }
}
