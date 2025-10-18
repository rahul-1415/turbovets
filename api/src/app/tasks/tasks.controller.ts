// apps/api/src/app/tasks/tasks.controller.ts
import { Controller, Get, Post, Put, Delete, Param, Body, Query, UseGuards, Req } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { Task, TaskStatus } from '../entities/task.entity';
import { Roles, RolesGuard } from '../auth/roles.guard';
import { AuthGuard } from '@nestjs/passport';

@Controller('tasks')
@UseGuards(AuthGuard('jwt'), RolesGuard)  // Require JWT auth and roles guard for all endpoints
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Get()
  async getTasks(
    @Req() req: any,
    @Query('status') status?: TaskStatus,
    @Query('category') category?: string
  ): Promise<Task[]> {
    const user = req.user;
    return this.tasksService.findAll(user, status, category);
  }

  @Get(':id')
  async getTask(@Req() req: any, @Param('id') id: number): Promise<Task> {
    const user = req.user;
    return this.tasksService.findOne(user, Number(id));
  }

  @Post()
  @Roles('Owner', 'Admin')  // Only Owner and Admin can create
  async createTask(@Req() req: any, @Body() body: { title: string; description?: string; category?: string; }): Promise<Task> {
    const user = req.user;
    return this.tasksService.createTask(user, body);
  }

  @Put(':id')
  @Roles('Owner', 'Admin')  // Only Owner/Admin can update
  async updateTask(@Req() req: any, @Param('id') id: number, @Body() body: Partial<Task>): Promise<Task> {
    const user = req.user;
    return this.tasksService.updateTask(user, Number(id), body);
  }

  @Delete(':id')
  @Roles('Owner')  // Only Owner can delete
  async deleteTask(@Req() req: any, @Param('id') id: number): Promise<{ message: string }> {
    const user = req.user;
    await this.tasksService.deleteTask(user, Number(id));
    return { message: `Task ${id} deleted` };
  }
}
