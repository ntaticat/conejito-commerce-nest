import { NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { CompaniesService } from './companies.service';
import { Company } from './entities/company.entity';

describe('CompaniesService', () => {
  let service: CompaniesService;
  let model: { findByIdAndUpdate: jest.Mock; findById: jest.Mock };

  beforeEach(async () => {
    model = { findByIdAndUpdate: jest.fn(), findById: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CompaniesService,
        { provide: getModelToken(Company.name), useValue: model },
      ],
    }).compile();

    service = module.get<CompaniesService>(CompaniesService);
  });

  it('creates by upserting on the client-supplied id', async () => {
    const exec = jest.fn().mockResolvedValue({ _id: 'co1', name: 'Conejito' });
    model.findByIdAndUpdate.mockReturnValue({ exec });

    const result = await service.create({
      id: 'co1',
      name: 'Conejito',
      ownerId: 'u1',
      updatedAt: 1,
    });

    expect(model.findByIdAndUpdate).toHaveBeenCalledWith(
      'co1',
      { $set: { name: 'Conejito', ownerId: 'u1', updatedAt: 1 } },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
        runValidators: true,
      },
    );
    expect(result).toEqual({ _id: 'co1', name: 'Conejito' });
  });

  it('throws NotFoundException when findOne finds nothing', async () => {
    const exec = jest.fn().mockResolvedValue(null);
    model.findById.mockReturnValue({ exec });

    await expect(service.findOne('missing')).rejects.toThrow(NotFoundException);
  });

  it('throws NotFoundException when updating a missing company', async () => {
    const exec = jest.fn().mockResolvedValue(null);
    model.findByIdAndUpdate.mockReturnValue({ exec });

    await expect(service.update('missing', { name: 'x' })).rejects.toThrow(
      NotFoundException,
    );
  });
});
