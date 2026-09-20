import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuthTokenPayload } from '../auth/auth-token-payload';
import { assertCompanyMembership } from '../auth/company-access';
import { UpsertDeltaDto } from './dto/upsert-delta.dto';
import {
  InventoryStock,
  InventoryStockDocument,
} from './entities/inventory-stock.entity';

@Injectable()
export class InventoryStockService {
  constructor(
    @InjectModel(InventoryStock.name)
    private readonly stockModel: Model<InventoryStockDocument>,
  ) {}

  // Único punto de escritura (igual que InventoryStockRepository.upsertDelta
  // del frontend): suma (o resta) atómicamente al balance, creando el
  // registro si no existía. El id es determinístico, lo calcula el backend
  // para no depender de que el cliente lo arme bien.
  async upsertDelta(dto: UpsertDeltaDto, user: AuthTokenPayload) {
    assertCompanyMembership(user, dto.companyId);

    const id = `${dto.locationId}_${dto.productId}`;
    return this.stockModel
      .findByIdAndUpdate(
        id,
        {
          $inc: { quantity: dto.delta },
          $set: { updatedAt: Date.now() },
          $setOnInsert: {
            companyId: dto.companyId,
            locationId: dto.locationId,
            productId: dto.productId,
          },
        },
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
    productId?: string,
  ) {
    assertCompanyMembership(user, companyId);

    const filter: Record<string, unknown> = { companyId };
    if (locationId) filter.locationId = locationId;
    if (productId) filter.productId = productId;
    return this.stockModel.find(filter).exec();
  }

  async findOne(id: string, user: AuthTokenPayload) {
    const stock = await this.stockModel.findById(id).exec();
    if (!stock) throw new NotFoundException(`InventoryStock ${id} not found`);
    assertCompanyMembership(user, stock.companyId);
    return stock;
  }
}
