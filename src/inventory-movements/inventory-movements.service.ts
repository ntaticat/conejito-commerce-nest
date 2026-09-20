import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuthTokenPayload } from '../auth/auth-token-payload';
import { assertCompanyMembership } from '../auth/company-access';
import { CreateInventoryMovementDto } from './dto/create-inventory-movement.dto';
import {
  InventoryMovement,
  InventoryMovementDocument,
} from './entities/inventory-movement.entity';

@Injectable()
export class InventoryMovementsService {
  constructor(
    @InjectModel(InventoryMovement.name)
    private readonly movementModel: Model<InventoryMovementDocument>,
  ) {}

  // Log inmutable: nunca hay update(). El upsert-por-id es solo para que un
  // reintento de sync del mismo movimiento sea idempotente, no para editar
  // uno existente — serverCreatedAt se fija con $setOnInsert así un retry
  // no lo pisa con una hora distinta.
  async create(dto: CreateInventoryMovementDto, user: AuthTokenPayload) {
    assertCompanyMembership(user, dto.companyId);

    const { id, ...data } = dto;
    return this.movementModel
      .findByIdAndUpdate(
        id,
        { $set: data, $setOnInsert: { serverCreatedAt: Date.now() } },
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
    locationId?: string,
    transferGroupId?: string,
    reason?: string,
    updatedAfter?: number,
  ) {
    assertCompanyMembership(user, companyId);

    const filter: Record<string, unknown> = { companyId };
    if (locationId) filter.locationId = locationId;
    if (transferGroupId) filter.transferGroupId = transferGroupId;
    if (reason) filter.reason = reason;
    if (updatedAfter !== undefined) filter.updatedAt = { $gt: updatedAfter };
    return this.movementModel.find(filter).exec();
  }

  async findOne(id: string, user: AuthTokenPayload) {
    const movement = await this.movementModel.findById(id).exec();
    if (!movement)
      throw new NotFoundException(`InventoryMovement ${id} not found`);
    assertCompanyMembership(user, movement.companyId);
    return movement;
  }
}
