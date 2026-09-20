import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { AuthTokenPayload } from '../auth/auth-token-payload';
import { InventoryMovement } from './entities/inventory-movement.entity';
import { InventoryMovementsService } from './inventory-movements.service';

function memberOf(companyId: string): AuthTokenPayload {
  return {
    sub: 'u1',
    username: 'maria',
    memberships: [{ companyId, role: ['owner'] }],
  };
}

const baseDto = {
  id: 'mv1',
  companyId: 'co1',
  locationId: 'loc1',
  productId: 'p1',
  type: 'entry' as const,
  reason: 'purchase' as const,
  quantity: 10,
  affectsStock: true,
  deviceCreatedAt: 1,
  createdByUserId: 'u1',
  updatedAt: 1,
};

describe('InventoryMovementsService', () => {
  let service: InventoryMovementsService;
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
        InventoryMovementsService,
        { provide: getModelToken(InventoryMovement.name), useValue: model },
      ],
    }).compile();

    service = module.get<InventoryMovementsService>(InventoryMovementsService);
  });

  it('creates by upserting on the client-supplied id, fixing serverCreatedAt on insert only', async () => {
    const exec = jest.fn().mockResolvedValue({ _id: 'mv1' });
    model.findByIdAndUpdate.mockReturnValue({ exec });

    await service.create(baseDto, memberOf('co1'));

    const [id, update, options] = model.findByIdAndUpdate.mock.calls[0];
    expect(id).toBe('mv1');
    expect(update.$set).toEqual({
      companyId: 'co1',
      locationId: 'loc1',
      productId: 'p1',
      type: 'entry',
      reason: 'purchase',
      quantity: 10,
      affectsStock: true,
      deviceCreatedAt: 1,
      createdByUserId: 'u1',
      updatedAt: 1,
    });
    expect(update.$setOnInsert).toHaveProperty('serverCreatedAt');
    expect(options.upsert).toBe(true);
  });

  it('rejects creating for a company the caller does not belong to', async () => {
    await expect(
      service.create({ ...baseDto, companyId: 'co-other' }, memberOf('co1')),
    ).rejects.toThrow(ForbiddenException);
  });

  it('filters by companyId, locationId, transferGroupId and reason when given', async () => {
    const exec = jest.fn().mockResolvedValue([]);
    model.find.mockReturnValue({ exec });

    await service.findAll(
      'co1',
      memberOf('co1'),
      'loc1',
      'tg1',
      'transfer_out',
    );

    expect(model.find).toHaveBeenCalledWith({
      companyId: 'co1',
      locationId: 'loc1',
      transferGroupId: 'tg1',
      reason: 'transfer_out',
    });
  });

  it('throws NotFoundException when findOne finds nothing', async () => {
    model.findById.mockReturnValue({ exec: jest.fn().mockResolvedValue(null) });

    await expect(service.findOne('missing', memberOf('co1'))).rejects.toThrow(
      NotFoundException,
    );
  });

  it('rejects findOne across companies', async () => {
    model.findById.mockReturnValue({
      exec: jest.fn().mockResolvedValue({ _id: 'mv1', companyId: 'co-other' }),
    });

    await expect(service.findOne('mv1', memberOf('co1'))).rejects.toThrow(
      ForbiddenException,
    );
  });
});
