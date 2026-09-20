import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuthTokenPayload } from '../auth/auth-token-payload';
import { assertCompanyMembership } from '../auth/company-access';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Product, ProductDocument } from './entities/product.entity';
import { buildCompanyScopeFilter } from '../common/company-scope-filter';

@Injectable()
export class ProductsService {
  constructor(
    @InjectModel(Product.name)
    private readonly productModel: Model<ProductDocument>,
  ) {}

  // El cliente empuja (push) productos locales ya creados/editados, siempre
  // con el mismo id: upsert para que un reintento de sync no falle por
  // duplicado ni pise datos con un create "en blanco".
  async create(createProductDto: CreateProductDto, user: AuthTokenPayload) {
    assertCompanyMembership(user, createProductDto.companyId);

    const { id, updated_at, ...data } = createProductDto;
    return this.productModel
      .findByIdAndUpdate(
        id,
        { $set: { ...data, updatedAt: updated_at } },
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
    categoryId?: string,
    updatedAfter?: number,
  ) {
    assertCompanyMembership(user, companyId);

    const filter = buildCompanyScopeFilter(companyId, updatedAfter);
    if (categoryId) filter.categoryIds = categoryId;
    return this.productModel.find(filter).exec();
  }

  async findOne(id: string, user: AuthTokenPayload) {
    const product = await this.productModel.findById(id).exec();
    if (!product) throw new NotFoundException(`Product ${id} not found`);
    assertCompanyMembership(user, product.companyId);
    return product;
  }

  async update(
    id: string,
    updateProductDto: UpdateProductDto,
    user: AuthTokenPayload,
  ) {
    const existing = await this.productModel.findById(id).exec();
    if (!existing) throw new NotFoundException(`Product ${id} not found`);
    assertCompanyMembership(user, existing.companyId);

    const { updated_at, ...data } = updateProductDto;
    const set: Record<string, unknown> = { ...data };
    if (updated_at !== undefined) set.updatedAt = updated_at;

    return this.productModel
      .findByIdAndUpdate(id, { $set: set }, { new: true, runValidators: true })
      .exec();
  }
}
