import { Test, TestingModule } from '@nestjs/testing';
import { RecurringOrdersController } from './recurring-orders.controller';
import { RecurringOrdersService } from './recurring-orders.service';

describe('RecurringOrdersController', () => {
  let controller: RecurringOrdersController;
  const service = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [RecurringOrdersController],
      providers: [{ provide: RecurringOrdersService, useValue: service }],
    }).compile();

    controller = module.get<RecurringOrdersController>(
      RecurringOrdersController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('converts the active query string to a boolean', () => {
    const user = { sub: 'u1', username: 'x', memberships: [] };
    controller.findAll('co1', user, 'true');
    expect(service.findAll).toHaveBeenCalledWith('co1', user, true, undefined);
  });

  it('converts updatedAfter to a number for an incremental pull', () => {
    const user = { sub: 'u1', username: 'x', memberships: [] };
    controller.findAll('co1', user, undefined, '1700000000000');
    expect(service.findAll).toHaveBeenCalledWith(
      'co1',
      user,
      false,
      1700000000000,
    );
  });
});
