import { Test, TestingModule } from '@nestjs/testing';
import { InventoryTransferGroupsController } from './inventory-transfer-groups.controller';
import { InventoryTransferGroupsService } from './inventory-transfer-groups.service';

describe('InventoryTransferGroupsController', () => {
  let controller: InventoryTransferGroupsController;
  const service = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [InventoryTransferGroupsController],
      providers: [
        { provide: InventoryTransferGroupsService, useValue: service },
      ],
    }).compile();

    controller = module.get<InventoryTransferGroupsController>(
      InventoryTransferGroupsController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
