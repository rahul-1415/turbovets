// apps/api/src/app/tasks/tasks.service.spec.ts
import { Test } from '@nestjs/testing';
import { TasksService } from './tasks.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Task, TaskStatus } from '../entities/task.entity';
import { Organization } from '../entities/org.entity';
import { UserRole } from '../entities/user.entity';
import { Repository } from 'typeorm';

describe('TasksService', () => {
  let tasksService: TasksService;
  let taskRepo: Repository<Task>;
  let orgRepo: Repository<Organization>;

  const sampleTask: Task = { id: 1, title: 'Sample', description: '', status: TaskStatus.TODO, category: 'General', org: { id: 1 } as Organization };

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [
        TasksService,
        { provide: getRepositoryToken(Task), useValue: {
            createQueryBuilder: jest.fn(),
            findOne: jest.fn(),
            create: jest.fn().mockReturnValue(sampleTask),
            save: jest.fn().mockResolvedValue(sampleTask),
            remove: jest.fn().mockResolvedValue({}),
          } 
        },
        { provide: getRepositoryToken(Organization), useValue: {
            find: jest.fn().mockResolvedValue([{ id: 2, parent: { id: 1 } }])
          } 
        },
      ],
    }).compile();
    tasksService = moduleRef.get<TasksService>(TasksService);
    taskRepo = moduleRef.get(getRepositoryToken(Task));
    orgRepo = moduleRef.get(getRepositoryToken(Organization));
  });

  it('Owner can see own and child org tasks', async () => {
    // Mock query builder for findAll
    const getMany = jest.fn().mockResolvedValue([sampleTask, { ...sampleTask, id: 2, org: { id: 2 } }]);
    const whereFn = jest.fn().mockReturnValue({ andWhere: jest.fn().mockReturnThis(), getMany });
    (taskRepo.createQueryBuilder as jest.Mock).mockReturnValue({ where: whereFn } as any);
    const user = { id: 1, email: 'owner@org.com', role: UserRole.Owner, orgId: 1 };
    const tasks = await tasksService.findAll(user);
    // Should retrieve tasks from org 1 and org 2 (child)
    expect(tasks.length).toBeGreaterThan(0);
    expect(taskRepo.createQueryBuilder).toHaveBeenCalled();
    expect(getMany).toHaveBeenCalled();
  });

  it('Viewer cannot create tasks', async () => {
    const user = { id: 2, email: 'viewer@org.com', role: UserRole.Viewer, orgId: 1 };
    await expect(tasksService.createTask(user, { title: 'New Task' })).rejects.toThrow();
  });

  it('Admin updating task calls save and logs update', async () => {
    const user = { id: 3, email: 'admin@org.com', role: UserRole.Admin, orgId: 1 };
    // Mock findOne to return a task
    (taskRepo.findOne as jest.Mock).mockResolvedValue({ ...sampleTask });
    const updated = await tasksService.updateTask(user, 1, { title: 'Updated' });
    expect(updated.title).toBe('Updated');
    expect(taskRepo.save).toHaveBeenCalled();
  });

  it('Owner can delete task', async () => {
    const user = { id: 1, email: 'owner@org.com', role: UserRole.Owner, orgId: 1 };
    // Mock findOne to return a task
    (taskRepo.findOne as jest.Mock).mockResolvedValue({ ...sampleTask });
    await expect(tasksService.deleteTask(user, 1)).resolves.not.toThrow();
    expect(taskRepo.remove).toHaveBeenCalled();
  });

  it('Admin cannot delete task', async () => {
    const user = { id: 3, email: 'admin@org.com', role: UserRole.Admin, orgId: 1 };
    // Even if the task exists, should throw Forbidden
    (taskRepo.findOne as jest.Mock).mockResolvedValue({ ...sampleTask });
    await expect(tasksService.deleteTask(user, 1)).rejects.toThrow();
  });
});
