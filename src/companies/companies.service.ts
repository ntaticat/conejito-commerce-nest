import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { Company, CompanyDocument } from './entities/company.entity';

@Injectable()
export class CompaniesService {
  constructor(
    @InjectModel(Company.name)
    private readonly companyModel: Model<CompanyDocument>,
  ) {}

  create(createCompanyDto: CreateCompanyDto) {
    const { id, ...data } = createCompanyDto;
    return this.companyModel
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

  async findOne(id: string) {
    const company = await this.companyModel.findById(id).exec();
    if (!company) throw new NotFoundException(`Company ${id} not found`);
    return company;
  }

  async update(id: string, updateCompanyDto: UpdateCompanyDto) {
    const company = await this.companyModel
      .findByIdAndUpdate(
        id,
        { $set: updateCompanyDto },
        { new: true, runValidators: true },
      )
      .exec();
    if (!company) throw new NotFoundException(`Company ${id} not found`);
    return company;
  }
}
