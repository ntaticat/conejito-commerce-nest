import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { AuthTokenPayload } from '../auth/auth-token-payload';
import { Product } from './entities/product.entity';
import { ProductsService } from './products.service';

function memberOf(companyId: string): AuthTokenPayload {
  return {
    sub: 'u1',
    username: 'maria',
    memberships: [{ companyId, role: ['owner'] }],
  };
}

describe('ProductsService', () => {
  let service: ProductsService;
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
        ProductsService,
        { provide: getModelToken(Product.name), useValue: model },
      ],
    }).compile();

    service = module.get<ProductsService>(ProductsService);
  });

  describe('create', () => {
    it('creates by upserting on the client-supplied id, mapping updated_at -> updatedAt', async () => {
      // Payload tal cual lo manda ApiProductDataSource.toBackendProduct() en
      // el frontend hoy: snake_case, sin taxId/categoryIds/deleted.
      const exec = jest
        .fn()
        .mockResolvedValue({ _id: 'p1', name: 'Zanahoria' });
      model.findByIdAndUpdate.mockReturnValue({ exec });

      const result = await service.create(
        {
          id: 'p1',
          companyId: 'co1',
          name: 'Zanahoria',
          cost: 100,
          price: 200,
          updated_at: 1,
        },
        memberOf('co1'),
      );

      expect(model.findByIdAndUpdate).toHaveBeenCalledWith(
        'p1',
        {
          $set: {
            companyId: 'co1',
            name: 'Zanahoria',
            cost: 100,
            price: 200,
            updatedAt: 1,
          },
        },
        {
          upsert: true,
          new: true,
          setDefaultsOnInsert: true,
          runValidators: true,
        },
      );
      expect(result).toEqual({ _id: 'p1', name: 'Zanahoria' });
    });

    it('rejects creating a product for a company the caller does not belong to', async () => {
      await expect(
        service.create(
          {
            id: 'p1',
            companyId: 'co-other',
            name: 'x',
            cost: 1,
            price: 1,
            updated_at: 1,
          },
          memberOf('co1'),
        ),
      ).rejects.toThrow(ForbiddenException);
      expect(model.findByIdAndUpdate).not.toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('filters by companyId, excludes deleted, and by categoryId when given', async () => {
      const exec = jest.fn().mockResolvedValue([]);
      model.find.mockReturnValue({ exec });

      await service.findAll('co1', memberOf('co1'), 'cat1');

      expect(model.find).toHaveBeenCalledWith({
        companyId: 'co1',
        deleted: { $ne: true },
        categoryIds: 'cat1',
      });
    });

    it('rejects listing a company the caller does not belong to', async () => {
      await expect(
        service.findAll('co-other', memberOf('co1')),
      ).rejects.toThrow(ForbiddenException);
      expect(model.find).not.toHaveBeenCalled();
    });

    it('includes deleted and filters by updatedAt when updatedAfter is given', async () => {
      const exec = jest.fn().mockResolvedValue([]);
      model.find.mockReturnValue({ exec });

      await service.findAll('co1', memberOf('co1'), 'cat1', 1700000000000);

      expect(model.find).toHaveBeenCalledWith({
        companyId: 'co1',
        updatedAt: { $gt: 1700000000000 },
        categoryIds: 'cat1',
      });
    });
  });

  describe('findOne', () => {
    it('throws NotFoundException when nothing matches', async () => {
      const exec = jest.fn().mockResolvedValue(null);
      model.findById.mockReturnValue({ exec });

      await expect(service.findOne('missing', memberOf('co1'))).rejects.toThrow(
        NotFoundException,
      );
    });

    it('rejects when the product belongs to a different company', async () => {
      const exec = jest
        .fn()
        .mockResolvedValue({ _id: 'p1', companyId: 'co-other' });
      model.findById.mockReturnValue({ exec });

      await expect(service.findOne('p1', memberOf('co1'))).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('returns the product when the caller belongs to its company', async () => {
      const exec = jest.fn().mockResolvedValue({ _id: 'p1', companyId: 'co1' });
      model.findById.mockReturnValue({ exec });

      const result = await service.findOne('p1', memberOf('co1'));

      expect(result).toEqual({ _id: 'p1', companyId: 'co1' });
    });
  });

  describe('update', () => {
    it('throws NotFoundException when updating a missing product', async () => {
      const exec = jest.fn().mockResolvedValue(null);
      model.findById.mockReturnValue({ exec });

      await expect(
        service.update('missing', { price: 300 }, memberOf('co1')),
      ).rejects.toThrow(NotFoundException);
      expect(model.findByIdAndUpdate).not.toHaveBeenCalled();
    });

    it('rejects updating a product that belongs to a different company', async () => {
      const findByIdExec = jest
        .fn()
        .mockResolvedValue({ _id: 'p1', companyId: 'co-other' });
      model.findById.mockReturnValue({ exec: findByIdExec });

      await expect(
        service.update('p1', { price: 300 }, memberOf('co1')),
      ).rejects.toThrow(ForbiddenException);
      expect(model.findByIdAndUpdate).not.toHaveBeenCalled();
    });

    it('maps updated_at -> updatedAt on update, when given', async () => {
      model.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue({ _id: 'p1', companyId: 'co1' }),
      });
      const updateExec = jest.fn().mockResolvedValue({ _id: 'p1', price: 300 });
      model.findByIdAndUpdate.mockReturnValue({ exec: updateExec });

      await service.update(
        'p1',
        { price: 300, updated_at: 5 },
        memberOf('co1'),
      );

      expect(model.findByIdAndUpdate).toHaveBeenCalledWith(
        'p1',
        { $set: { price: 300, updatedAt: 5 } },
        { new: true, runValidators: true },
      );
    });

    it('does not touch updatedAt on update when updated_at is not given', async () => {
      model.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue({ _id: 'p1', companyId: 'co1' }),
      });
      const updateExec = jest.fn().mockResolvedValue({ _id: 'p1', price: 300 });
      model.findByIdAndUpdate.mockReturnValue({ exec: updateExec });

      await service.update('p1', { price: 300 }, memberOf('co1'));

      expect(model.findByIdAndUpdate).toHaveBeenCalledWith(
        'p1',
        { $set: { price: 300 } },
        { new: true, runValidators: true },
      );
    });
  });
});
