import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { AuthTokenPayload } from '../auth/auth-token-payload';
import { InventoryLocation } from '../inventory-locations/entities/inventory-location.entity';
import { InventoryStock } from '../inventory-stock/entities/inventory-stock.entity';
import { Membership } from './entities/membership.entity';
import { MembershipsService } from './memberships.service';

function actorWithRole(companyId: string, role: string[]): AuthTokenPayload {
  return { sub: 'actor', username: 'actor', memberships: [{ companyId, role }] };
}

describe('MembershipsService', () => {
  let service: MembershipsService;
  let model: {
    findByIdAndUpdate: jest.Mock;
    find: jest.Mock;
    findOne: jest.Mock;
    findById: jest.Mock;
  };
  let locationModel: { findOne: jest.Mock };
  let stockModel: { find: jest.Mock };

  beforeEach(async () => {
    model = {
      findByIdAndUpdate: jest.fn(),
      find: jest.fn(),
      findOne: jest.fn(),
      findById: jest.fn(),
    };
    locationModel = { findOne: jest.fn() };
    locationModel.findOne.mockReturnValue({ exec: jest.fn().mockResolvedValue(null) });
    stockModel = { find: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MembershipsService,
        { provide: getModelToken(Membership.name), useValue: model },
        { provide: getModelToken(InventoryLocation.name), useValue: locationModel },
        { provide: getModelToken(InventoryStock.name), useValue: stockModel },
      ],
    }).compile();

    service = module.get<MembershipsService>(MembershipsService);
  });

  describe('create', () => {
    it('creates by upserting on the client-supplied id, without an authorization check, when the membership is new', async () => {
      model.findById.mockReturnValue({ exec: jest.fn().mockResolvedValue(null) });
      const exec = jest.fn().mockResolvedValue({ _id: 'm1' });
      model.findByIdAndUpdate.mockReturnValue({ exec });

      await service.create(
        { id: 'm1', companyId: 'co1', userId: 'u1', role: ['owner'], active: true, updatedAt: 1 },
        actorWithRole('co1', []), // JWT recién emitido por register(), sin memberships todavía
      );

      expect(model.findByIdAndUpdate).toHaveBeenCalledWith(
        'm1',
        { $set: { companyId: 'co1', userId: 'u1', role: ['owner'], active: true, updatedAt: 1 } },
        { upsert: true, new: true, setDefaultsOnInsert: true, runValidators: true },
      );
    });

    it('applies the same authorization rules as update() when the id already exists (sync push of an edit)', async () => {
      model.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue({ companyId: 'co1', userId: 'u2', role: ['seller'] }),
      });

      await expect(
        service.create(
          { id: 'm1', companyId: 'co1', userId: 'u2', role: ['owner', 'seller'], active: true, updatedAt: 2 },
          actorWithRole('co1', ['admin']),
        ),
      ).rejects.toThrow(ForbiddenException);
      expect(model.findByIdAndUpdate).not.toHaveBeenCalled();
    });
  });

  describe('findMany', () => {
    it('resolves the active membership when both companyId and userId are given, for a caller who belongs to that company', async () => {
      const exec = jest.fn().mockResolvedValue({ _id: 'm1' });
      model.findOne.mockReturnValue({ exec });

      await service.findMany(actorWithRole('co1', ['owner']), 'co1', 'u1');

      expect(model.findOne).toHaveBeenCalledWith({ companyId: 'co1', userId: 'u1', active: true });
    });

    it('rejects listing another company it does not belong to', async () => {
      await expect(
        service.findMany(actorWithRole('co-other', ['owner']), 'co1', undefined),
      ).rejects.toThrow(ForbiddenException);
    });

    it('lists by companyId alone for a member of that company', async () => {
      const exec = jest.fn().mockResolvedValue([]);
      model.find.mockReturnValue({ exec });

      await service.findMany(actorWithRole('co1', ['owner']), 'co1', undefined);

      expect(model.find).toHaveBeenCalledWith({ companyId: 'co1' });
    });

    it('lists by userId alone only when it is the caller\'s own userId', async () => {
      const exec = jest.fn().mockResolvedValue([]);
      model.find.mockReturnValue({ exec });
      const actor = actorWithRole('co1', ['owner']);
      actor.sub = 'u1';

      await service.findMany(actor, undefined, 'u1');

      expect(model.find).toHaveBeenCalledWith({ userId: 'u1' });
    });

    it('rejects listing another user\'s memberships by userId', async () => {
      const actor = actorWithRole('co1', ['owner']);
      actor.sub = 'u1';

      await expect(service.findMany(actor, undefined, 'u2')).rejects.toThrow(ForbiddenException);
    });

    it('requires at least one filter', async () => {
      await expect(service.findMany(actorWithRole('co1', ['owner']))).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('findOne', () => {
    it('throws NotFoundException when nothing is found', async () => {
      model.findById.mockReturnValue({ exec: jest.fn().mockResolvedValue(null) });

      await expect(service.findOne('missing', actorWithRole('co1', ['owner']))).rejects.toThrow(
        NotFoundException,
      );
    });

    it('rejects fetching a membership from a company the caller does not belong to', async () => {
      model.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue({ _id: 'm1', companyId: 'co-other' }),
      });

      await expect(service.findOne('m1', actorWithRole('co1', ['owner']))).rejects.toThrow(
        ForbiddenException,
      );
    });
  });

  describe('update (authorization rules)', () => {
    const existingSeller = { companyId: 'co1', userId: 'u2', role: ['seller'] };

    it('rejects an actor with neither owner nor admin in that company', async () => {
      model.findById.mockReturnValue({ exec: jest.fn().mockResolvedValue({ ...existingSeller }) });

      await expect(
        service.update('m1', { active: false }, actorWithRole('co1', ['seller'])),
      ).rejects.toThrow(ForbiddenException);
      expect(model.findByIdAndUpdate).not.toHaveBeenCalled();
    });

    it('lets an owner grant the owner role', async () => {
      model.findById.mockReturnValue({ exec: jest.fn().mockResolvedValue({ ...existingSeller }) });
      model.findByIdAndUpdate.mockReturnValue({ exec: jest.fn().mockResolvedValue({ _id: 'm1' }) });

      await service.update('m1', { role: ['owner', 'seller'] }, actorWithRole('co1', ['owner']));

      expect(model.findByIdAndUpdate).toHaveBeenCalled();
    });

    it('rejects an admin granting the owner role', async () => {
      model.findById.mockReturnValue({ exec: jest.fn().mockResolvedValue({ ...existingSeller }) });

      await expect(
        service.update('m1', { role: ['owner', 'seller'] }, actorWithRole('co1', ['admin'])),
      ).rejects.toThrow(ForbiddenException);
    });

    it('rejects an admin revoking the owner role', async () => {
      model.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue({ companyId: 'co1', userId: 'u2', role: ['owner'] }),
      });

      await expect(
        service.update('m1', { role: [] as any }, actorWithRole('co1', ['admin'])),
      ).rejects.toThrow(ForbiddenException);
    });

    it('lets an admin toggle admin/seller roles', async () => {
      model.findById.mockReturnValue({ exec: jest.fn().mockResolvedValue({ ...existingSeller }) });
      model.findByIdAndUpdate.mockReturnValue({ exec: jest.fn().mockResolvedValue({ _id: 'm1' }) });

      await service.update('m1', { role: ['admin'] }, actorWithRole('co1', ['admin']));

      expect(model.findByIdAndUpdate).toHaveBeenCalled();
    });

    it('rejects removing the seller role while the member still has stock', async () => {
      model.findById.mockReturnValue({ exec: jest.fn().mockResolvedValue({ ...existingSeller }) });
      locationModel.findOne.mockReturnValue({
        exec: jest.fn().mockResolvedValue({ _id: 'loc1' }),
      });
      stockModel.find.mockReturnValue({
        exec: jest.fn().mockResolvedValue([{ quantity: 3 }]),
      });

      await expect(
        service.update('m1', { role: [] as any }, actorWithRole('co1', ['owner'])),
      ).rejects.toThrow(BadRequestException);
      expect(model.findByIdAndUpdate).not.toHaveBeenCalled();
    });

    it('allows removing the seller role when there is no stock left', async () => {
      model.findById.mockReturnValue({ exec: jest.fn().mockResolvedValue({ ...existingSeller }) });
      locationModel.findOne.mockReturnValue({
        exec: jest.fn().mockResolvedValue({ _id: 'loc1' }),
      });
      stockModel.find.mockReturnValue({ exec: jest.fn().mockResolvedValue([{ quantity: 0 }]) });
      model.findByIdAndUpdate.mockReturnValue({ exec: jest.fn().mockResolvedValue({ _id: 'm1' }) });

      await service.update('m1', { role: [] as any }, actorWithRole('co1', ['owner']));

      expect(model.findByIdAndUpdate).toHaveBeenCalled();
    });

    it('allows removing the seller role when the member never had their own location', async () => {
      model.findById.mockReturnValue({ exec: jest.fn().mockResolvedValue({ ...existingSeller }) });
      locationModel.findOne.mockReturnValue({ exec: jest.fn().mockResolvedValue(null) });
      model.findByIdAndUpdate.mockReturnValue({ exec: jest.fn().mockResolvedValue({ _id: 'm1' }) });

      await service.update('m1', { role: [] as any }, actorWithRole('co1', ['owner']));

      expect(model.findByIdAndUpdate).toHaveBeenCalled();
    });

    it('rejects an admin deactivating an owner (closing the role-editing rule around it)', async () => {
      model.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue({ companyId: 'co1', userId: 'u2', role: ['owner'] }),
      });

      await expect(
        service.update('m1', { active: false }, actorWithRole('co1', ['admin'])),
      ).rejects.toThrow(ForbiddenException);
      expect(model.findByIdAndUpdate).not.toHaveBeenCalled();
    });

    it('lets an owner deactivate another owner', async () => {
      model.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue({ companyId: 'co1', userId: 'u2', role: ['owner'] }),
      });
      model.findByIdAndUpdate.mockReturnValue({ exec: jest.fn().mockResolvedValue({ _id: 'm1' }) });

      await service.update('m1', { active: false }, actorWithRole('co1', ['owner']));

      expect(model.findByIdAndUpdate).toHaveBeenCalled();
    });

    it('rejects editing a membership from a company the caller does not belong to', async () => {
      model.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue({ companyId: 'co-other', userId: 'u2', role: ['seller'] }),
      });

      await expect(
        service.update('m1', { active: false }, actorWithRole('co1', ['owner'])),
      ).rejects.toThrow(ForbiddenException);
    });

    it('throws NotFoundException when the membership does not exist', async () => {
      model.findById.mockReturnValue({ exec: jest.fn().mockResolvedValue(null) });

      await expect(
        service.update('missing', { active: false }, actorWithRole('co1', ['owner'])),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
