import { Test, TestingModule } from '@nestjs/testing';
import { ShiftProductsController } from './shift-products.controller';
import { ShiftProductsService } from './shift-products.service';

describe('ShiftProductsController', () => {
  let controller: ShiftProductsController;
  const service = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    incrementSold: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ShiftProductsController],
      providers: [{ provide: ShiftProductsService, useValue: service }],
    }).compile();

    controller = module.get<ShiftProductsController>(ShiftProductsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
