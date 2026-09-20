import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { AuthTokenPayload } from '../auth/auth-token-payload';
import { Shift } from './entities/shift.entity';
import { ShiftsService } from './shifts.service';

function memberOf(companyId: string): AuthTokenPayload {
  return {
    sub: 'u1',
    username: 'maria',
    memberships: [{ companyId, role: ['owner'] }],
  };
}

describe('ShiftsService', () => {
  let service: ShiftsService;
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
        ShiftsService,
        { provide: getModelToken(Shift.name), useValue: model },
      ],
    }).compile();

    service = module.get<ShiftsService>(ShiftsService);
  });

  it('creates by upserting on the client-supplied id', async () => {
    const exec = jest.fn().mockResolvedValue({ _id: 'sh1' });
    model.findByIdAndUpdate.mockReturnValue({ exec });

    await service.create(
      {
        id: 'sh1',
        companyId: 'co1',
        sellerId: 'u1',
        locationId: 'loc1',
        status: 'open',
        openedAt: 1,
        updatedAt: 1,
      },
      memberOf('co1'),
    );

    expect(model.findByIdAndUpdate).toHaveBeenCalledWith(
      'sh1',
      {
        $set: {
          companyId: 'co1',
          sellerId: 'u1',
          locationId: 'loc1',
          status: 'open',
          openedAt: 1,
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

  it('filters by sellerId and status when given (covers getOpenShift)', async () => {
    const exec = jest.fn().mockResolvedValue([]);
    model.find.mockReturnValue({ exec });

    await service.findAll('co1', memberOf('co1'), 'u1', 'open');

    expect(model.find).toHaveBeenCalledWith({
      companyId: 'co1',
      sellerId: 'u1',
      status: 'open',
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
      exec: jest.fn().mockResolvedValue({ _id: 'sh1', companyId: 'co-other' }),
    });

    await expect(
      service.update('sh1', { status: 'closed' }, memberOf('co1')),
    ).rejects.toThrow(ForbiddenException);
    expect(model.findByIdAndUpdate).not.toHaveBeenCalled();
  });
});
