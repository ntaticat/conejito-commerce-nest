import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuthTokenPayload } from '../auth/auth-token-payload';
import { assertCompanyMembership } from '../auth/company-access';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { Category, CategoryDocument } from './entities/category.entity';
import { buildCompanyScopeFilter } from '../common/company-scope-filter';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectModel(Category.name)
    private readonly categoryModel: Model<CategoryDocument>,
  ) {}

  async create(createCategoryDto: CreateCategoryDto, user: AuthTokenPayload) {
    assertCompanyMembership(user, createCategoryDto.companyId);

    const { id, ...data } = createCategoryDto;
    return this.categoryModel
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
    return this.categoryModel
      .find(buildCompanyScopeFilter(companyId, updatedAfter))
      .exec();
  }

  async findOne(id: string, user: AuthTokenPayload) {
    const category = await this.categoryModel.findById(id).exec();
    if (!category) throw new NotFoundException(`Category ${id} not found`);
    assertCompanyMembership(user, category.companyId);
    return category;
  }

  async update(
    id: string,
    updateCategoryDto: UpdateCategoryDto,
    user: AuthTokenPayload,
  ) {
    const existing = await this.categoryModel.findById(id).exec();
    if (!existing) throw new NotFoundException(`Category ${id} not found`);
    assertCompanyMembership(user, existing.companyId);

    return this.categoryModel
      .findByIdAndUpdate(
        id,
        { $set: updateCategoryDto },
        { new: true, runValidators: true },
      )
      .exec();
  }

  // Soft delete, igual que CategoryRepository.remove() del frontend.
  async remove(id: string, user: AuthTokenPayload) {
    const existing = await this.categoryModel.findById(id).exec();
    if (!existing) throw new NotFoundException(`Category ${id} not found`);
    assertCompanyMembership(user, existing.companyId);

    return this.categoryModel
      .findByIdAndUpdate(
        id,
        { $set: { deleted: true, updatedAt: Date.now() } },
        { new: true },
      )
      .exec();
  }
}
