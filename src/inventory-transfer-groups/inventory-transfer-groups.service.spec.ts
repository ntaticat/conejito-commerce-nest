import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { AuthTokenPayload } from '../auth/auth-token-payload';
import { InventoryTransferGroup } from './entities/inventory-transfer-group.entity';
import { InventoryTransferGroupsService } from './inventory-transfer-groups.service';

function memberOf(companyId: string): AuthTokenPayload {
  return {
    sub: 'u1',
    username: 'maria',
    memberships: [{ companyId, role: ['owner'] }],
  };
}

describe('InventoryTransferGroupsService', () => {
  let service: InventoryTransferGroupsService;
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
        InventoryTransferGroupsService,
        {
          provide: getModelToken(InventoryTransferGroup.name),
          useValue: model,
        },
      ],
    }).compile();

    service = module.get<InventoryTransferGroupsService>(
      InventoryTransferGroupsService,
    );
  });

  it('creates by upserting on the client-supplied id', async () => {
    const exec = jest.fn().mockResolvedValue({ _id: 'tg1' });
    model.findByIdAndUpdate.mockReturnValue({ exec });

    await service.create(
      {
        id: 'tg1',
        companyId: 'co1',
        fromLocationId: 'locA',
        toLocationId: 'locB',
        status: 'pending',
        sentAt: 1,
        updatedAt: 1,
      },
      memberOf('co1'),
    );

    expect(model.findByIdAndUpdate).toHaveBeenCalledWith(
      'tg1',
      {
        $set: {
          companyId: 'co1',
          fromLocationId: 'locA',
          toLocationId: 'locB',
          status: 'pending',
          sentAt: 1,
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

  it('filters pending transfers for a given destination location', async () => {
    const exec = jest.fn().mockResolvedValue([]);
    model.find.mockReturnValue({ exec });

    await service.findAll('co1', memberOf('co1'), 'locB');

    expect(model.find).toHaveBeenCalledWith({
      companyId: 'co1',
      toLocationId: 'locB',
      status: 'pending',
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
      exec: jest.fn().mockResolvedValue({ _id: 'tg1', companyId: 'co-other' }),
    });

    await expect(
      service.update('tg1', { status: 'accepted' }, memberOf('co1')),
    ).rejects.toThrow(ForbiddenException);
    expect(model.findByIdAndUpdate).not.toHaveBeenCalled();
  });
});
