import { UnauthorizedException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import * as bcrypt from 'bcryptjs';
import { AuthService } from './auth.service';
import { User } from '../users/entities/user.entity';
import { Membership } from '../memberships/entities/membership.entity';

describe('AuthService', () => {
  let service: AuthService;
  let userModel: { create: jest.Mock; findOne: jest.Mock };
  let membershipModel: { find: jest.Mock };
  let jwtService: { signAsync: jest.Mock };

  beforeEach(async () => {
    userModel = { create: jest.fn(), findOne: jest.fn() };
    membershipModel = { find: jest.fn() };
    jwtService = { signAsync: jest.fn().mockResolvedValue('signed.jwt.token') };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: getModelToken(User.name), useValue: userModel },
        { provide: getModelToken(Membership.name), useValue: membershipModel },
        { provide: JwtService, useValue: jwtService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  describe('register', () => {
    it('hashes the password, creates the user and issues a token with no memberships yet', async () => {
      userModel.create.mockResolvedValue({
        _id: 'u1',
        username: 'maria',
        name: 'Maria',
        email: 'maria@example.com',
        currentCompanyId: null,
      });

      const result = await service.register({
        id: 'u1',
        username: 'maria',
        password: 'supersecret',
        name: 'Maria',
        email: 'maria@example.com',
      });

      const created = userModel.create.mock.calls[0][0];
      expect(created._id).toBe('u1');
      expect(created.username).toBe('maria');
      expect(created.passwordHash).not.toBe('supersecret');
      expect(await bcrypt.compare('supersecret', created.passwordHash)).toBe(
        true,
      );

      expect(jwtService.signAsync).toHaveBeenCalledWith({
        sub: 'u1',
        username: 'maria',
        memberships: [],
      });
      expect(result).toEqual({
        accessToken: 'signed.jwt.token',
        user: {
          id: 'u1',
          username: 'maria',
          name: 'Maria',
          email: 'maria@example.com',
          currentCompanyId: null,
        },
        memberships: [],
      });
    });

    it('omits the email key when creating a user without one, to keep the sparse unique index working', async () => {
      userModel.create.mockResolvedValue({
        _id: 'u1',
        username: 'maria',
        name: 'Maria',
        email: null,
        currentCompanyId: null,
      });

      await service.register({
        id: 'u1',
        username: 'maria',
        password: 'supersecret',
        name: 'Maria',
        email: null,
      });

      const created = userModel.create.mock.calls[0][0];
      expect(created).not.toHaveProperty('email');
    });
  });

  describe('login', () => {
    it('rejects when no user matches the identifier', async () => {
      userModel.findOne.mockReturnValue({
        select: jest
          .fn()
          .mockReturnValue({ exec: jest.fn().mockResolvedValue(null) }),
      });

      await expect(
        service.login({ identifier: 'ghost', password: 'whatever' }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('rejects on a wrong password without revealing which part failed', async () => {
      const passwordHash = await bcrypt.hash('correct-password', 4);
      userModel.findOne.mockReturnValue({
        select: jest.fn().mockReturnValue({
          exec: jest
            .fn()
            .mockResolvedValue({ _id: 'u1', username: 'maria', passwordHash }),
        }),
      });

      await expect(
        service.login({ identifier: 'maria', password: 'wrong-password' }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('looks up by username OR email, and issues a token with active memberships/roles', async () => {
      const passwordHash = await bcrypt.hash('correct-password', 4);
      userModel.findOne.mockReturnValue({
        select: jest.fn().mockReturnValue({
          exec: jest.fn().mockResolvedValue({
            _id: 'u1',
            username: 'maria',
            name: 'Maria',
            email: 'maria@example.com',
            currentCompanyId: 'co1',
            passwordHash,
          }),
        }),
      });
      membershipModel.find.mockReturnValue({
        exec: jest
          .fn()
          .mockResolvedValue([
            { companyId: 'co1', role: ['owner', 'admin', 'seller'] },
          ]),
      });

      const result = await service.login({
        identifier: 'maria@example.com',
        password: 'correct-password',
      });

      expect(userModel.findOne).toHaveBeenCalledWith({
        $or: [
          { username: 'maria@example.com' },
          { email: 'maria@example.com' },
        ],
      });
      expect(membershipModel.find).toHaveBeenCalledWith({
        userId: 'u1',
        active: true,
      });
      expect(jwtService.signAsync).toHaveBeenCalledWith({
        sub: 'u1',
        username: 'maria',
        memberships: [{ companyId: 'co1', role: ['owner', 'admin', 'seller'] }],
      });
      expect(result.memberships).toEqual([
        { companyId: 'co1', role: ['owner', 'admin', 'seller'] },
      ]);
      expect(result.user.currentCompanyId).toBe('co1');
    });

    it('rejects login when the account has no active membership left in any company', async () => {
      const passwordHash = await bcrypt.hash('correct-password', 4);
      userModel.findOne.mockReturnValue({
        select: jest.fn().mockReturnValue({
          exec: jest
            .fn()
            .mockResolvedValue({ _id: 'u1', username: 'maria', passwordHash }),
        }),
      });
      membershipModel.find.mockReturnValue({ exec: jest.fn().mockResolvedValue([]) });

      await expect(
        service.login({ identifier: 'maria', password: 'correct-password' }),
      ).rejects.toThrow(UnauthorizedException);
      expect(jwtService.signAsync).not.toHaveBeenCalled();
    });
  });
});
