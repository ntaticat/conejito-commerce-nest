import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

describe('AuthController', () => {
  let controller: AuthController;
  const service = { register: jest.fn(), login: jest.fn() };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: service }],
    }).compile();

    controller = module.get<AuthController>(AuthController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('delegates register to the service', async () => {
    const dto = {
      id: 'u1',
      username: 'maria',
      password: 'supersecret',
      name: 'Maria',
    };
    await controller.register(dto);
    expect(service.register).toHaveBeenCalledWith(dto);
  });

  it('delegates login to the service', async () => {
    const dto = { identifier: 'maria', password: 'supersecret' };
    await controller.login(dto);
    expect(service.login).toHaveBeenCalledWith(dto);
  });
});
