// apps/api/src/app/entities/org.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany } from 'typeorm';
import { User } from './user.entity';
import { Task } from './task.entity';

@Entity('organizations')
export class Organization {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  // Self-referencing relationship for parent-child hierarchy (2-level)
  @ManyToOne(() => Organization, org => org.children, { onDelete: 'CASCADE', nullable: true })
  parent: Organization;

  @OneToMany(() => Organization, org => org.parent)
  children: Organization[];

  // One organization has many users and tasks
  @OneToMany(() => User, user => user.org)
  users: User[];

  @OneToMany(() => Task, task => task.org)
  tasks: Task[];
}
