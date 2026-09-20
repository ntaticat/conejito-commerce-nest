import { Test, TestingModule } from '@nestjs/testing';
import { InventoryLocationsController } from './inventory-locations.controller';
import { InventoryLocationsService } from './inventory-locations.service';

describe('InventoryLocationsController', () => {
  let controller: InventoryLocationsController;
  const service = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [InventoryLocationsController],
      providers: [{ provide: InventoryLocationsService, useValue: service }],
    }).compile();

    controller = module.get<InventoryLocationsController>(
      InventoryLocationsController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
