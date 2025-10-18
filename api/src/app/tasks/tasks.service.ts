// apps/api/src/app/tasks/tasks.service.ts
import { Injectable, ForbiddenException, NotFoundException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Task, TaskStatus } from '../entities/task.entity';
import { Organization } from '../entities/org.entity';
import { UserRole } from '../entities/user.entity';

interface UserPayload { id: number; email: string; role: UserRole; orgId: number; }

@Injectable()
export class TasksService {
  private logger = new Logger(TasksService.name);

  constructor(
    @InjectRepository(Task) private tasksRepo: Repository<Task>,
    @InjectRepository(Organization) private orgRepo: Repository<Organization>,
  ) {}

  /** Helper to get all org IDs the user has access to (their org and child orgs if owner) */
  private async getAuthorizedOrgIds(user: UserPayload): Promise<number[]> {
    const orgIds: number[] = [user.orgId];
    if (user.role === UserRole.Owner) {
      // If user is Owner, include any child organizations of their org
      const children = await this.orgRepo.find({ where: { parent: { id: user.orgId } } });
      for (const child of children) {
        orgIds.push(child.id);
      }
    }
    return orgIds;
  }

  async findAll(user: UserPayload, statusFilter?: TaskStatus, categoryFilter?: string): Promise<Task[]> {
    const orgIds = await this.getAuthorizedOrgIds(user);
    // Build a query to get tasks for the allowed org(s), with optional filtering
    let query = this.tasksRepo.createQueryBuilder('task')
      .where('task.orgId IN (:...orgIds)', { orgIds });
    if (statusFilter) {
      query = query.andWhere('task.status = :status', { status: statusFilter });
    }
    if (categoryFilter) {
      query = query.andWhere('task.category = :category', { category: categoryFilter });
    }
    const tasks = await query.getMany();
    // (No role restriction here beyond org scope; all roles can view tasks they are authorized to)
    return tasks;
  }

  async findOne(user: UserPayload, taskId: number): Promise<Task> {
    const orgIds = await this.getAuthorizedOrgIds(user);
    const task = await this.tasksRepo.findOne({
      where: { id: taskId, org: { id: In(orgIds) } },
    });
    if (!task) {
      throw new NotFoundException(`Task ${taskId} not found or not accessible`);
    }
    return task;
  }

  async createTask(user: UserPayload, data: Partial<Task>): Promise<Task> {
    // Only Owner or Admin can create tasks
    if (user.role === UserRole.Viewer) {
      throw new ForbiddenException('Viewer role cannot create tasks');
    }
    // Assign the task to the user's organization
    const task = this.tasksRepo.create({
      title: data.title,
      description: data.description || '',
      status: data.status || TaskStatus.TODO,
      category: data.category || null,
      org: { id: user.orgId } as Organization,
    });
    const saved = await this.tasksRepo.save(task);
    this.logger.log(`User ${user.email} created task #${saved.id} (${saved.title})`);
    return saved;
  }

  async updateTask(user: UserPayload, taskId: number, updates: Partial<Task>): Promise<Task> {
    const task = await this.findOne(user, taskId);
    // By this point, we know the task exists and is in user's authorized org(s)
    // Enforce role permissions:
    if (user.role === UserRole.Viewer) {
      throw new ForbiddenException('Viewer role cannot update tasks');
    }
    if (user.role === UserRole.Admin) {
      // Admin can update title/desc/status, but let's restrict delete in deleteTask method
      // (No extra restriction here for simplicity)
    }
    // Apply updates
    if (updates.title !== undefined) task.title = updates.title;
    if (updates.description !== undefined) task.description = updates.description;
    if (updates.status !== undefined) task.status = updates.status as TaskStatus;
    if (updates.category !== undefined) task.category = updates.category;
    const updated = await this.tasksRepo.save(task);
    this.logger.log(`User ${user.email} updated task #${task.id} - changes: ${JSON.stringify(updates)}`);
    return updated;
  }

  async deleteTask(user: UserPayload, taskId: number): Promise<void> {
    // Only Owners can delete tasks in this example
    if (user.role !== UserRole.Owner) {
      throw new ForbiddenException('Only Owners can delete tasks');
    }
    const task = await this.findOne(user, taskId);
    await this.tasksRepo.remove(task);
    this.logger.log(`User ${user.email} deleted task #${task.id} (${task.title})`);
  }
}
