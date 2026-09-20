import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { AuthTokenPayload } from '../auth/auth-token-payload';
import { CategoriesService } from './categories.service';
import { Category } from './entities/category.entity';

function memberOf(companyId: string): AuthTokenPayload {
  return {
    sub: 'u1',
    username: 'maria',
    memberships: [{ companyId, role: ['owner'] }],
  };
}

describe('CategoriesService', () => {
  let service: CategoriesService;
  let model: {
    findByIdAndUpdate: jest.Mock;
    find: jest.Mock;
    findById: jest.Mock;
  };

  beforeEach(async () => {
    model = {
      findByIdAndUpdate: jest.fn(),
      find: jest.fn(),
      findById: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CategoriesService,
        { provide: getModelToken(Category.name), useValue: model },
      ],
    }).compile();

    service = module.get<CategoriesService>(CategoriesService);
  });

  it('creates by upserting on the client-supplied id', async () => {
    const exec = jest.fn().mockResolvedValue({ _id: 'c1', name: 'Verduras' });
    model.findByIdAndUpdate.mockReturnValue({ exec });

    const result = await service.create(
      { id: 'c1', companyId: 'co1', name: 'Verduras', updatedAt: 1 },
      memberOf('co1'),
    );

    expect(model.findByIdAndUpdate).toHaveBeenCalledWith(
      'c1',
      { $set: { companyId: 'co1', name: 'Verduras', updatedAt: 1 } },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
        runValidators: true,
      },
    );
    expect(result).toEqual({ _id: 'c1', name: 'Verduras' });
  });

  it('rejects creating a category for a company the caller does not belong to', async () => {
    await expect(
      service.create(
        { id: 'c1', companyId: 'co-other', name: 'x', updatedAt: 1 },
        memberOf('co1'),
      ),
    ).rejects.toThrow(ForbiddenException);
  });

  it('excludes deleted categories and scopes by companyId', async () => {
    const exec = jest.fn().mockResolvedValue([]);
    model.find.mockReturnValue({ exec });

    await service.findAll('co1', memberOf('co1'));

    expect(model.find).toHaveBeenCalledWith({
      companyId: 'co1',
      deleted: { $ne: true },
    });
  });

  it('includes deleted and filters by updatedAt when updatedAfter is given', async () => {
    const exec = jest.fn().mockResolvedValue([]);
    model.find.mockReturnValue({ exec });

    await service.findAll('co1', memberOf('co1'), 1700000000000);

    expect(model.find).toHaveBeenCalledWith({
      companyId: 'co1',
      updatedAt: { $gt: 1700000000000 },
    });
  });

  it('throws NotFoundException when findOne finds nothing', async () => {
    const exec = jest.fn().mockResolvedValue(null);
    model.findById.mockReturnValue({ exec });

    await expect(service.findOne('missing', memberOf('co1'))).rejects.toThrow(
      NotFoundException,
    );
  });

  it('rejects findOne when the category belongs to a different company', async () => {
    const exec = jest
      .fn()
      .mockResolvedValue({ _id: 'c1', companyId: 'co-other' });
    model.findById.mockReturnValue({ exec });

    await expect(service.findOne('c1', memberOf('co1'))).rejects.toThrow(
      ForbiddenException,
    );
  });

  it('soft-deletes by setting deleted: true', async () => {
    model.findById.mockReturnValue({
      exec: jest.fn().mockResolvedValue({ _id: 'c1', companyId: 'co1' }),
    });
    model.findByIdAndUpdate.mockReturnValue({
      exec: jest.fn().mockResolvedValue({ _id: 'c1', deleted: true }),
    });

    await service.remove('c1', memberOf('co1'));

    const [id, update] = model.findByIdAndUpdate.mock.calls[0];
    expect(id).toBe('c1');
    expect(update.$set.deleted).toBe(true);
  });

  it('rejects removing a category that belongs to a different company', async () => {
    model.findById.mockReturnValue({
      exec: jest.fn().mockResolvedValue({ _id: 'c1', companyId: 'co-other' }),
    });

    await expect(service.remove('c1', memberOf('co1'))).rejects.toThrow(
      ForbiddenException,
    );
    expect(model.findByIdAndUpdate).not.toHaveBeenCalled();
  });

  it('throws NotFoundException when removing a missing category', async () => {
    model.findById.mockReturnValue({ exec: jest.fn().mockResolvedValue(null) });

    await expect(service.remove('missing', memberOf('co1'))).rejects.toThrow(
      NotFoundException,
    );
  });
});
