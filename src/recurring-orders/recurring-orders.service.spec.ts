import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { AuthTokenPayload } from '../auth/auth-token-payload';
import { RecurringOrder } from './entities/recurring-order.entity';
import { RecurringOrdersService } from './recurring-orders.service';

function memberOf(companyId: string): AuthTokenPayload {
  return {
    sub: 'u1',
    username: 'maria',
    memberships: [{ companyId, role: ['owner'] }],
  };
}

const sampleItems = [{ productId: 'p1', quantity: 2, unitPrice: 100 }];

describe('RecurringOrdersService', () => {
  let service: RecurringOrdersService;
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
        RecurringOrdersService,
        { provide: getModelToken(RecurringOrder.name), useValue: model },
      ],
    }).compile();

    service = module.get<RecurringOrdersService>(RecurringOrdersService);
  });

  it('creates by upserting on the client-supplied id', async () => {
    const exec = jest.fn().mockResolvedValue({ _id: 'ro1' });
    model.findByIdAndUpdate.mockReturnValue({ exec });

    await service.create(
      {
        id: 'ro1',
        companyId: 'co1',
        customerId: 'cu1',
        items: sampleItems,
        daysOfWeek: [1, 3, 5],
        active: true,
        updatedAt: 1,
      },
      memberOf('co1'),
    );

    expect(model.findByIdAndUpdate).toHaveBeenCalledWith(
      'ro1',
      {
        $set: {
          companyId: 'co1',
          customerId: 'cu1',
          items: sampleItems,
          daysOfWeek: [1, 3, 5],
          active: true,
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
          id: 'ro1',
          companyId: 'co-other',
          customerId: 'cu1',
          items: sampleItems,
          daysOfWeek: [1],
          active: true,
          updatedAt: 1,
        },
        memberOf('co1'),
      ),
    ).rejects.toThrow(ForbiddenException);
  });

  it('filters by active when activeOnly is true', async () => {
    const exec = jest.fn().mockResolvedValue([]);
    model.find.mockReturnValue({ exec });

    await service.findAll('co1', memberOf('co1'), true);

    expect(model.find).toHaveBeenCalledWith({ companyId: 'co1', active: true });
  });

  it('does not filter by active when activeOnly is falsy', async () => {
    const exec = jest.fn().mockResolvedValue([]);
    model.find.mockReturnValue({ exec });

    await service.findAll('co1', memberOf('co1'));

    expect(model.find).toHaveBeenCalledWith({ companyId: 'co1' });
  });

  it('throws NotFoundException when findOne finds nothing', async () => {
    model.findById.mockReturnValue({ exec: jest.fn().mockResolvedValue(null) });

    await expect(service.findOne('missing', memberOf('co1'))).rejects.toThrow(
      NotFoundException,
    );
  });

  it('rejects update across companies without writing', async () => {
    model.findById.mockReturnValue({
      exec: jest.fn().mockResolvedValue({ _id: 'ro1', companyId: 'co-other' }),
    });

    await expect(
      service.update('ro1', { active: false }, memberOf('co1')),
    ).rejects.toThrow(ForbiddenException);
    expect(model.findByIdAndUpdate).not.toHaveBeenCalled();
  });
});
