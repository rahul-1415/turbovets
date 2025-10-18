// apps/api/src/app/auth/auth.service.spec.ts
import { Test } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';
import { JwtService } from '@nestjs/jwt';
import { User, UserRole } from '../entities/user.entity';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Organization } from '../entities/org.entity';

describe('AuthService', () => {
  let authService: AuthService;
  let usersRepo: Repository<User>;
  let jwtService: JwtService;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: getRepositoryToken(User),
          useValue: {
            findOne: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(Organization),
          useValue: {},
        },
        {
          provide: JwtService,
          useValue: {
            sign: jest.fn().mockReturnValue('fake-jwt-token'),
          },
        },
      ],
    }).compile();

    authService = moduleRef.get<AuthService>(AuthService);
    usersRepo = moduleRef.get(getRepositoryToken(User));
    jwtService = moduleRef.get(JwtService);
  });

  it('should return a token and user data for valid credentials', async () => {
    const plainPass = 'testpass';
    const hashedPass = await bcrypt.hash(plainPass, 1);

    const user = {
      id: 1,
      email: 'user@test.com',
      password: hashedPass,
      role: UserRole.Owner,
      org: { id: 1, name: 'Org' } as Organization,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as any; // using 'any' to bypass strict type issues

    (usersRepo.findOne as jest.Mock).mockResolvedValue(user);

    const result = await authService.login(user.email, plainPass);

    expect(result.token).toBe('fake-jwt-token');
    expect(result.user.email).toBe(user.email);
    expect((result.user as any).password).toBeUndefined(); // password should be removed
  });

  it('should throw Unauthorized for invalid credentials', async () => {
    (usersRepo.findOne as jest.Mock).mockResolvedValue(null);

    await expect(authService.login('nonexistent@test.com', 'pass')).rejects.toThrow();
  });
});
