import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuthTokenPayload } from '../auth/auth-token-payload';
import { assertCompanyMembership } from '../auth/company-access';
import { CreateProductImageDto } from './dto/create-product-image.dto';
import { UpdateProductImageDto } from './dto/update-product-image.dto';
import {
  ProductImage,
  ProductImageDocument,
} from './entities/product-image.entity';

@Injectable()
export class ProductImagesService {
  constructor(
    @InjectModel(ProductImage.name)
    private readonly productImageModel: Model<ProductImageDocument>,
  ) {}

  async create(dto: CreateProductImageDto, user: AuthTokenPayload) {
    assertCompanyMembership(user, dto.companyId);

    const { id, ...data } = dto;
    return this.productImageModel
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
    productId?: string,
    updatedAfter?: number,
  ) {
    assertCompanyMembership(user, companyId);

    const filter: Record<string, unknown> = {
      companyId,
      deleted: { $ne: true },
    };
    if (productId) filter.productId = productId;
    if (updatedAfter !== undefined) filter.updatedAt = { $gt: updatedAfter };
    return this.productImageModel.find(filter).exec();
  }

  async findOne(id: string, user: AuthTokenPayload) {
    const image = await this.productImageModel.findById(id).exec();
    if (!image) throw new NotFoundException(`ProductImage ${id} not found`);
    assertCompanyMembership(user, image.companyId);
    return image;
  }

  async update(id: string, dto: UpdateProductImageDto, user: AuthTokenPayload) {
    const existing = await this.productImageModel.findById(id).exec();
    if (!existing) throw new NotFoundException(`ProductImage ${id} not found`);
    assertCompanyMembership(user, existing.companyId);

    return this.productImageModel
      .findByIdAndUpdate(id, { $set: dto }, { new: true, runValidators: true })
      .exec();
  }
}
