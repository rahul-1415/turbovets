// apps/api/src/app/entities/user.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Organization } from './org.entity';

export enum UserRole {
  Owner = 'Owner',
  Admin = 'Admin',
  Viewer = 'Viewer',
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  email: string;

  @Column()  // store hashed password
  password: string;

  @Column({ type: 'enum', enum: UserRole, default: UserRole.Viewer })
  role: UserRole;

  @ManyToOne(() => Organization, org => org.users, { eager: true })
  org: Organization;
}
