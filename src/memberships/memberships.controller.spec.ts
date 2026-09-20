import { Test, TestingModule } from '@nestjs/testing';
import { AuthTokenPayload } from '../auth/auth-token-payload';
import { MembershipsController } from './memberships.controller';
import { MembershipsService } from './memberships.service';

function actorWithRole(companyId: string, role: string[]): AuthTokenPayload {
  return { sub: 'actor', username: 'actor', memberships: [{ companyId, role }] };
}

describe('MembershipsController', () => {
  let controller: MembershipsController;
  const service = {
    create: jest.fn(),
    findMany: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MembershipsController],
      providers: [{ provide: MembershipsService, useValue: service }],
    }).compile();

    controller = module.get<MembershipsController>(MembershipsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('passes the authenticated user and companyId/userId query params through to the service', () => {
    const user = actorWithRole('co1', ['owner']);

    controller.findMany(user, 'co1', 'u1');

    expect(service.findMany).toHaveBeenCalledWith(user, 'co1', 'u1');
  });

  it('passes the authenticated user through on update', () => {
    const user = actorWithRole('co1', ['owner']);

    controller.update('m1', { active: false }, user);

    expect(service.update).toHaveBeenCalledWith('m1', { active: false }, user);
  });
});
