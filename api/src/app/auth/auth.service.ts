// apps/api/src/app/auth/auth.service.ts
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { User, UserRole } from '../entities/user.entity';
import { Organization } from '../entities/org.entity';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private usersRepo: Repository<User>,
    @InjectRepository(Organization) private orgRepo: Repository<Organization>,
    private jwtService: JwtService,
  ) {}

  /** Validate user credentials and return JWT token */
  async login(email: string, plainPassword: string) {
    const user = await this.usersRepo.findOne({ where: { email } });
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const passwordValid = await bcrypt.compare(plainPassword, user.password);
    if (!passwordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }
    // Create JWT payload
    const payload = { sub: user.id, email: user.email, role: user.role, orgId: user.org.id };
    const token = this.jwtService.sign(payload);
    // Return token and user info (excluding password)
    const { password, ...userData } = user;
    return { token, user: userData };
  }

  /** Optionally, create a new user (for registration - not exposed via controller in this challenge) */
  async register(email: string, plainPassword: string, role: UserRole, orgId: number) {
    const org = await this.orgRepo.findOneBy({ id: orgId });
    if (!org) throw new UnauthorizedException('Organization not found');
    const hash = await bcrypt.hash(plainPassword, 12);
    const newUser = this.usersRepo.create({ email, password: hash, role, org });
    return this.usersRepo.save(newUser);
  }
}
