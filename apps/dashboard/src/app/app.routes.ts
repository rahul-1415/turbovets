// apps/dashboard/src/app/app.routes.ts
import { Routes } from '@angular/router';
import { LoginComponent } from './components/login.component';
import { TaskListComponent } from './components/task-list.component';
import { TaskBoardComponent } from './components/task-board.component';
import { TaskFormComponent } from './components/task-form.component';
import { AuthGuard } from './services/auth.guard';

export const appRoutes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: '', canActivate: [AuthGuard], component: TaskListComponent },
  { path: 'board', canActivate: [AuthGuard], component: TaskBoardComponent },
  { path: 'tasks/new', canActivate: [AuthGuard], component: TaskFormComponent },
  { path: 'tasks/:id/edit', canActivate: [AuthGuard], component: TaskFormComponent },
  { path: '**', redirectTo: '' }
];
