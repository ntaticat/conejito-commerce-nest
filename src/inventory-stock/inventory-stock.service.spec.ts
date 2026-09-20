import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { AuthTokenPayload } from '../auth/auth-token-payload';
import { InventoryStock } from './entities/inventory-stock.entity';
import { InventoryStockService } from './inventory-stock.service';

function memberOf(companyId: string): AuthTokenPayload {
  return {
    sub: 'u1',
    username: 'maria',
    memberships: [{ companyId, role: ['owner'] }],
  };
}

describe('InventoryStockService', () => {
  let service: InventoryStockService;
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
        InventoryStockService,
        { provide: getModelToken(InventoryStock.name), useValue: model },
      ],
    }).compile();

    service = module.get<InventoryStockService>(InventoryStockService);
  });

  it('computes the id from locationId+productId and applies an atomic $inc', async () => {
    const exec = jest.fn().mockResolvedValue({ _id: 'loc1_p1', quantity: 5 });
    model.findByIdAndUpdate.mockReturnValue({ exec });

    await service.upsertDelta(
      { companyId: 'co1', locationId: 'loc1', productId: 'p1', delta: 5 },
      memberOf('co1'),
    );

    const [id, update, options] = model.findByIdAndUpdate.mock.calls[0];
    expect(id).toBe('loc1_p1');
    expect(update.$inc).toEqual({ quantity: 5 });
    expect(update.$setOnInsert).toEqual({
      companyId: 'co1',
      locationId: 'loc1',
      productId: 'p1',
    });
    expect(options.upsert).toBe(true);
  });

  it('rejects a delta for a company the caller does not belong to', async () => {
    await expect(
      service.upsertDelta(
        {
          companyId: 'co-other',
          locationId: 'loc1',
          productId: 'p1',
          delta: 1,
        },
        memberOf('co1'),
      ),
    ).rejects.toThrow(ForbiddenException);
    expect(model.findByIdAndUpdate).not.toHaveBeenCalled();
  });

  it('filters by companyId, locationId and productId when given', async () => {
    const exec = jest.fn().mockResolvedValue([]);
    model.find.mockReturnValue({ exec });

    await service.findAll('co1', memberOf('co1'), 'loc1', 'p1');

    expect(model.find).toHaveBeenCalledWith({
      companyId: 'co1',
      locationId: 'loc1',
      productId: 'p1',
    });
  });

  it('throws NotFoundException when findOne finds nothing', async () => {
    model.findById.mockReturnValue({ exec: jest.fn().mockResolvedValue(null) });

    await expect(service.findOne('missing', memberOf('co1'))).rejects.toThrow(
      NotFoundException,
    );
  });
});
