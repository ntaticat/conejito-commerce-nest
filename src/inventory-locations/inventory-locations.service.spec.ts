import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { AuthTokenPayload } from '../auth/auth-token-payload';
import { InventoryLocation } from './entities/inventory-location.entity';
import { InventoryLocationsService } from './inventory-locations.service';

function memberOf(companyId: string): AuthTokenPayload {
  return {
    sub: 'u1',
    username: 'maria',
    memberships: [{ companyId, role: ['owner'] }],
  };
}

describe('InventoryLocationsService', () => {
  let service: InventoryLocationsService;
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
        InventoryLocationsService,
        { provide: getModelToken(InventoryLocation.name), useValue: model },
      ],
    }).compile();

    service = module.get<InventoryLocationsService>(InventoryLocationsService);
  });

  it('creates by upserting on the client-supplied id', async () => {
    const exec = jest.fn().mockResolvedValue({ _id: 'l1' });
    model.findByIdAndUpdate.mockReturnValue({ exec });

    await service.create(
      {
        id: 'l1',
        companyId: 'co1',
        type: 'primary',
        name: 'Inventario general',
        updatedAt: 1,
      },
      memberOf('co1'),
    );

    expect(model.findByIdAndUpdate).toHaveBeenCalledWith(
      'l1',
      {
        $set: {
          companyId: 'co1',
          type: 'primary',
          name: 'Inventario general',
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
          id: 'l1',
          companyId: 'co-other',
          type: 'primary',
          name: 'x',
          updatedAt: 1,
        },
        memberOf('co1'),
      ),
    ).rejects.toThrow(ForbiddenException);
  });

  it('filters by companyId, type and ownerUserId when given', async () => {
    const exec = jest.fn().mockResolvedValue([]);
    model.find.mockReturnValue({ exec });

    await service.findAll('co1', memberOf('co1'), 'secondary', 'u9');

    expect(model.find).toHaveBeenCalledWith({
      companyId: 'co1',
      deleted: { $ne: true },
      type: 'secondary',
      ownerUserId: 'u9',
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
      exec: jest.fn().mockResolvedValue({ _id: 'l1', companyId: 'co-other' }),
    });

    await expect(
      service.update('l1', { name: 'x' }, memberOf('co1')),
    ).rejects.toThrow(ForbiddenException);
    expect(model.findByIdAndUpdate).not.toHaveBeenCalled();
  });
});
