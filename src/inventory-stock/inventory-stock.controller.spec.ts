import { Test, TestingModule } from '@nestjs/testing';
import { InventoryStockController } from './inventory-stock.controller';
import { InventoryStockService } from './inventory-stock.service';

describe('InventoryStockController', () => {
  let controller: InventoryStockController;
  const service = {
    upsertDelta: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [InventoryStockController],
      providers: [{ provide: InventoryStockService, useValue: service }],
    }).compile();

    controller = module.get<InventoryStockController>(InventoryStockController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
