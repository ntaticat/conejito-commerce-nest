import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { AuthTokenPayload } from '../auth/auth-token-payload';
import { CustomersService } from './customers.service';
import { Customer } from './entities/customer.entity';

function memberOf(companyId: string): AuthTokenPayload {
  return {
    sub: 'u1',
    username: 'maria',
    memberships: [{ companyId, role: ['owner'] }],
  };
}

describe('CustomersService', () => {
  let service: CustomersService;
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
        CustomersService,
        { provide: getModelToken(Customer.name), useValue: model },
      ],
    }).compile();

    service = module.get<CustomersService>(CustomersService);
  });

  it('creates by upserting on the client-supplied id', async () => {
    const exec = jest.fn().mockResolvedValue({ _id: 'cu1', name: 'Ana' });
    model.findByIdAndUpdate.mockReturnValue({ exec });

    const result = await service.create(
      { id: 'cu1', companyId: 'co1', name: 'Ana', active: true, updatedAt: 1 },
      memberOf('co1'),
    );

    expect(model.findByIdAndUpdate).toHaveBeenCalledWith(
      'cu1',
      { $set: { companyId: 'co1', name: 'Ana', active: true, updatedAt: 1 } },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
        runValidators: true,
      },
    );
    expect(result).toEqual({ _id: 'cu1', name: 'Ana' });
  });

  it('rejects creating for a company the caller does not belong to', async () => {
    await expect(
      service.create(
        {
          id: 'cu1',
          companyId: 'co-other',
          name: 'x',
          active: true,
          updatedAt: 1,
        },
        memberOf('co1'),
      ),
    ).rejects.toThrow(ForbiddenException);
  });

  it('scopes findAll by companyId', async () => {
    const exec = jest.fn().mockResolvedValue([]);
    model.find.mockReturnValue({ exec });

    await service.findAll('co1', memberOf('co1'));

    expect(model.find).toHaveBeenCalledWith({ companyId: 'co1' });
  });

  it('filters by updatedAt when updatedAfter is given, for an incremental pull', async () => {
    const exec = jest.fn().mockResolvedValue([]);
    model.find.mockReturnValue({ exec });

    await service.findAll('co1', memberOf('co1'), 1700000000000);

    expect(model.find).toHaveBeenCalledWith({
      companyId: 'co1',
      updatedAt: { $gt: 1700000000000 },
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
      exec: jest.fn().mockResolvedValue({ _id: 'cu1', companyId: 'co-other' }),
    });

    await expect(service.findOne('cu1', memberOf('co1'))).rejects.toThrow(
      ForbiddenException,
    );
  });

  it('rejects update across companies without writing', async () => {
    model.findById.mockReturnValue({
      exec: jest.fn().mockResolvedValue({ _id: 'cu1', companyId: 'co-other' }),
    });

    await expect(
      service.update('cu1', { active: false }, memberOf('co1')),
    ).rejects.toThrow(ForbiddenException);
    expect(model.findByIdAndUpdate).not.toHaveBeenCalled();
  });
});
