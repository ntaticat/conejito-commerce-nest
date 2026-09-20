import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuthTokenPayload } from '../auth/auth-token-payload';
import { assertCompanyMembership } from '../auth/company-access';
import { CreateInventoryTransferGroupDto } from './dto/create-inventory-transfer-group.dto';
import { UpdateInventoryTransferGroupDto } from './dto/update-inventory-transfer-group.dto';
import {
  InventoryTransferGroup,
  InventoryTransferGroupDocument,
} from './entities/inventory-transfer-group.entity';

@Injectable()
export class InventoryTransferGroupsService {
  constructor(
    @InjectModel(InventoryTransferGroup.name)
    private readonly transferGroupModel: Model<InventoryTransferGroupDocument>,
  ) {}

  async create(dto: CreateInventoryTransferGroupDto, user: AuthTokenPayload) {
    assertCompanyMembership(user, dto.companyId);

    const { id, ...data } = dto;
    return this.transferGroupModel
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

  // pendingForLocation: "transferencias pendientes de aceptar en esta
  // ubicación" (toLocationId=X, status=pending) — ver
  // InventoryTransferGroupRepository.getPendingForLocation() del frontend.
  async findAll(
    companyId: string,
    user: AuthTokenPayload,
    pendingForLocation?: string,
    updatedAfter?: number,
  ) {
    assertCompanyMembership(user, companyId);

    const filter: Record<string, unknown> = { companyId };
    if (pendingForLocation) {
      filter.toLocationId = pendingForLocation;
      filter.status = 'pending';
    }
    if (updatedAfter !== undefined) filter.updatedAt = { $gt: updatedAfter };
    return this.transferGroupModel.find(filter).exec();
  }

  async findOne(id: string, user: AuthTokenPayload) {
    const group = await this.transferGroupModel.findById(id).exec();
    if (!group)
      throw new NotFoundException(`InventoryTransferGroup ${id} not found`);
    assertCompanyMembership(user, group.companyId);
    return group;
  }

  async update(
    id: string,
    dto: UpdateInventoryTransferGroupDto,
    user: AuthTokenPayload,
  ) {
    const existing = await this.transferGroupModel.findById(id).exec();
    if (!existing)
      throw new NotFoundException(`InventoryTransferGroup ${id} not found`);
    assertCompanyMembership(user, existing.companyId);

    return this.transferGroupModel
      .findByIdAndUpdate(id, { $set: dto }, { new: true, runValidators: true })
      .exec();
  }
}
