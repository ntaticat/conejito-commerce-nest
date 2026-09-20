import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { AuthTokenPayload } from '../auth/auth-token-payload';
import { ShiftProduct } from './entities/shift-product.entity';
import { ShiftProductsService } from './shift-products.service';

function memberOf(companyId: string): AuthTokenPayload {
  return {
    sub: 'u1',
    username: 'maria',
    memberships: [{ companyId, role: ['owner'] }],
  };
}

describe('ShiftProductsService', () => {
  let service: ShiftProductsService;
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
        ShiftProductsService,
        { provide: getModelToken(ShiftProduct.name), useValue: model },
      ],
    }).compile();

    service = module.get<ShiftProductsService>(ShiftProductsService);
  });

  it('creates by upserting on the client-supplied id', async () => {
    const exec = jest.fn().mockResolvedValue({ _id: 'sp1' });
    model.findByIdAndUpdate.mockReturnValue({ exec });

    await service.create(
      {
        id: 'sp1',
        companyId: 'co1',
        shiftId: 'sh1',
        productId: 'p1',
        initialStock: 20,
        updatedAt: 1,
      },
      memberOf('co1'),
    );

    expect(model.findByIdAndUpdate).toHaveBeenCalledWith(
      'sp1',
      {
        $set: {
          companyId: 'co1',
          shiftId: 'sh1',
          productId: 'p1',
          initialStock: 20,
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
  });

  it('scopes findAll by companyId and optionally by shiftId', async () => {
    const exec = jest.fn().mockResolvedValue([]);
    model.find.mockReturnValue({ exec });

    await service.findAll('co1', memberOf('co1'), 'sh1');

    expect(model.find).toHaveBeenCalledWith({
      companyId: 'co1',
      shiftId: 'sh1',
    });
  });

  it('throws NotFoundException when findOne finds nothing', async () => {
    model.findById.mockReturnValue({ exec: jest.fn().mockResolvedValue(null) });

    await expect(service.findOne('missing', memberOf('co1'))).rejects.toThrow(
      NotFoundException,
    );
  });

  describe('incrementSold', () => {
    it('applies an atomic $inc to soldCount', async () => {
      model.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue({ _id: 'sp1', companyId: 'co1' }),
      });
      const updateExec = jest
        .fn()
        .mockResolvedValue({ _id: 'sp1', soldCount: 3 });
      model.findByIdAndUpdate.mockReturnValue({ exec: updateExec });

      await service.incrementSold('sp1', { quantity: 3 }, memberOf('co1'));

      const [id, update] = model.findByIdAndUpdate.mock.calls[0];
      expect(id).toBe('sp1');
      expect(update.$inc).toEqual({ soldCount: 3 });
    });

    it('rejects incrementing across companies without writing', async () => {
      model.findById.mockReturnValue({
        exec: jest
          .fn()
          .mockResolvedValue({ _id: 'sp1', companyId: 'co-other' }),
      });

      await expect(
        service.incrementSold('sp1', { quantity: 1 }, memberOf('co1')),
      ).rejects.toThrow(ForbiddenException);
      expect(model.findByIdAndUpdate).not.toHaveBeenCalled();
    });

    it('throws NotFoundException when incrementing a missing shift product', async () => {
      model.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      await expect(
        service.incrementSold('missing', { quantity: 1 }, memberOf('co1')),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
