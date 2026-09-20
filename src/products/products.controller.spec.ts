import { Test, TestingModule } from '@nestjs/testing';
import { AuthTokenPayload } from '../auth/auth-token-payload';
import { ProductsController } from './products.controller';
import { ProductsService } from './products.service';

describe('ProductsController', () => {
  let controller: ProductsController;
  const service = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
  };
  const user: AuthTokenPayload = {
    sub: 'u1',
    username: 'maria',
    memberships: [],
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProductsController],
      providers: [{ provide: ProductsService, useValue: service }],
    }).compile();

    controller = module.get<ProductsController>(ProductsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('passes companyId/categoryId query params and the current user through to the service', () => {
    controller.findAll('co1', user, 'cat1');
    expect(service.findAll).toHaveBeenCalledWith('co1', user, 'cat1', undefined);
  });

  it('converts updatedAfter to a number for an incremental pull', () => {
    controller.findAll('co1', user, undefined, '1700000000000');
    expect(service.findAll).toHaveBeenCalledWith(
      'co1',
      user,
      undefined,
      1700000000000,
    );
  });
});
