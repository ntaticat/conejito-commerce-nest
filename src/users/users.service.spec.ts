import { NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { User } from './entities/user.entity';
import { UsersService } from './users.service';

describe('UsersService', () => {
  let service: UsersService;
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
        UsersService,
        { provide: getModelToken(User.name), useValue: model },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('creates by upserting on the client-supplied id', async () => {
    const exec = jest.fn().mockResolvedValue({ _id: 'u1', name: 'Rafael' });
    model.findByIdAndUpdate.mockReturnValue({ exec });

    const result = await service.create({
      id: 'u1',
      name: 'Rafael',
      updatedAt: 1,
    });

    expect(model.findByIdAndUpdate).toHaveBeenCalledWith(
      'u1',
      { $set: { name: 'Rafael', updatedAt: 1 } },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
        runValidators: true,
      },
    );
    expect(result).toEqual({ _id: 'u1', name: 'Rafael' });
  });

  it('omits the email key from $set when creating a user without one, to keep the sparse unique index working', async () => {
    const exec = jest.fn().mockResolvedValue({ _id: 'u1', name: 'Rafael' });
    model.findByIdAndUpdate.mockReturnValue({ exec });

    await service.create({
      id: 'u1',
      name: 'Rafael',
      updatedAt: 1,
      email: null,
    });

    expect(model.findByIdAndUpdate).toHaveBeenCalledWith(
      'u1',
      { $set: { name: 'Rafael', updatedAt: 1 } },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
        runValidators: true,
      },
    );
  });

  it('throws NotFoundException when findOne finds nothing', async () => {
    const exec = jest.fn().mockResolvedValue(null);
    model.findById.mockReturnValue({ exec });

    await expect(service.findOne('missing')).rejects.toThrow(NotFoundException);
  });

  it('throws NotFoundException when updating a missing user', async () => {
    const exec = jest.fn().mockResolvedValue(null);
    model.findByIdAndUpdate.mockReturnValue({ exec });

    await expect(service.update('missing', { name: 'x' })).rejects.toThrow(
      NotFoundException,
    );
  });
});
