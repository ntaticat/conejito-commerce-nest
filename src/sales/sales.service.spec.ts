import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { AuthTokenPayload } from '../auth/auth-token-payload';
import { Sale } from './entities/sale.entity';
import { SalesService } from './sales.service';

function memberOf(companyId: string): AuthTokenPayload {
  return {
    sub: 'u1',
    username: 'maria',
    memberships: [{ companyId, role: ['owner'] }],
  };
}

describe('SalesService', () => {
  let service: SalesService;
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
        SalesService,
        { provide: getModelToken(Sale.name), useValue: model },
      ],
    }).compile();

    service = module.get<SalesService>(SalesService);
  });

  it('creates by upserting on the client-supplied id', async () => {
    const exec = jest.fn().mockResolvedValue({ _id: 's1' });
    model.findByIdAndUpdate.mockReturnValue({ exec });

    await service.create(
      {
        id: 's1',
        companyId: 'co1',
        shiftId: 'sh1',
        productId: 'p1',
        quantity: 2,
        unitPrice: 100,
        total: 200,
        soldAt: 1,
        updatedAt: 1,
      },
      memberOf('co1'),
    );

    expect(model.findByIdAndUpdate).toHaveBeenCalledWith(
      's1',
      {
        $set: {
          companyId: 'co1',
          shiftId: 'sh1',
          productId: 'p1',
          quantity: 2,
          unitPrice: 100,
          total: 200,
          soldAt: 1,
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

  it('rejects creating for a company the caller does not belong to', async () => {
    await expect(
      service.create(
        {
          id: 's1',
          companyId: 'co-other',
          shiftId: 'sh1',
          productId: 'p1',
          quantity: 1,
          unitPrice: 1,
          total: 1,
          soldAt: 1,
          updatedAt: 1,
        },
        memberOf('co1'),
      ),
    ).rejects.toThrow(ForbiddenException);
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

  it('rejects update across companies without writing', async () => {
    model.findById.mockReturnValue({
      exec: jest.fn().mockResolvedValue({ _id: 's1', companyId: 'co-other' }),
    });

    await expect(
      service.update('s1', { quantity: 5 }, memberOf('co1')),
    ).rejects.toThrow(ForbiddenException);
    expect(model.findByIdAndUpdate).not.toHaveBeenCalled();
  });
});
