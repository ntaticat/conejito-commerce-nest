import { Test, TestingModule } from '@nestjs/testing';
import { InventoryMovementsController } from './inventory-movements.controller';
import { InventoryMovementsService } from './inventory-movements.service';

describe('InventoryMovementsController', () => {
  let controller: InventoryMovementsController;
  const service = { create: jest.fn(), findAll: jest.fn(), findOne: jest.fn() };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [InventoryMovementsController],
      providers: [{ provide: InventoryMovementsService, useValue: service }],
    }).compile();

    controller = module.get<InventoryMovementsController>(
      InventoryMovementsController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
